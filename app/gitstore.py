"""Server-side git hosting and progress tracking.

Every stored exercise gets a bare git repository (named after its exercise id)
owned by the teacher who created it. Learners never receive git credentials and
never touch the repository directly; the app drives git on their behalf through
the tracking endpoints:

- On upload/update the exercise's student-facing files are committed to the
  ``main`` branch.
- When a learner works on an assigned exercise, a ``student/<username>`` branch
  is created from ``main``. The learner's client periodically posts its current
  source, and we commit it to that branch when it changed, then push.
- If the teacher later updates the exercise (``main`` advances), the learner's
  branch no longer merges cleanly, which the client detects and offers to rebase.

Teachers can clone the repository and every branch over the git HTTP server
using their git credentials.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
from pathlib import Path

# Where bare repositories live. Overridable so tests can isolate their data.
REPOS_DIR = Path(os.environ.get("GIT_REPOS_DIR", str(Path(__file__).resolve().parent / "repos")))

_GIT = "git"
_GIT_IDENTITY = ["-c", "user.name=Debugging Gym", "-c", "user.email=gym@localhost"]
_PUSH_TIMEOUT = 30


def _run(
    args: list[str],
    cwd: Path | None = None,
    timeout: int = _PUSH_TIMEOUT,
) -> subprocess.CompletedProcess:
    """Run git, returning the completed process (raises on non-zero exit)."""
    return subprocess.run(
        args,
        cwd=str(cwd) if cwd else None,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=True,
    )


def _bare_dir(repo: str) -> Path:
    return REPOS_DIR / f"{repo}.git"


def _workdir(repo: str, branch: str) -> Path:
    return REPOS_DIR / "work" / repo / branch


def repo_exists(repo: str) -> bool:
    return _bare_dir(repo).exists()


def branch_for(username: str) -> str:
    """The branch a learner's work lives on."""
    return f"student/{username}"


def _files_to_write(files: dict[str, str]) -> dict[str, str]:
    """The student-facing files stored in a repo, keyed by filename."""
    return {k: v for k, v in files.items()}


def init_repo(repo: str, files: dict[str, str]) -> None:
    """Create a bare repository with an initial commit on ``main``."""
    bare = _bare_dir(repo)
    if bare.exists():
        return
    bare.parent.mkdir(parents=True, exist_ok=True)
    _run([_GIT, "init", "--bare", "-b", "main", str(bare)])
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        _run([_GIT, "clone", "-q", str(bare), str(work)])
        for name, content in files.items():
            target = work / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        _run([_GIT, "add", "-A"], cwd=work)
        _run([_GIT, *_GIT_IDENTITY, "commit", "-q", "-m", "Initial exercise"], cwd=work)
        _run([_GIT, "branch", "-M", "main"], cwd=work)
        _run([_GIT, "push", "-q", "origin", "main"], cwd=work)


def _ensure_workdir(repo: str, branch: str) -> Path:
    """Clone (or update) the learner branch into a working directory."""
    bare = _bare_dir(repo)
    work = _workdir(repo, branch)
    work.parent.mkdir(parents=True, exist_ok=True)
    if not (work / ".git").exists():
        _run([_GIT, "clone", "-q", str(bare), str(work)])
    _run([_GIT, "-C", str(work), "fetch", "-q", "origin"])

    # Check out the branch: use the local branch if present, otherwise create it
    # from origin/main (or origin/branch once it has been pushed).
    def ref_exists(ref: str) -> bool:
        return (
            subprocess.run(
                [_GIT, "-C", str(work), "rev-parse", "--verify", ref],
                capture_output=True,
                text=True,
                timeout=10,
            ).returncode
            == 0
        )

    if ref_exists(f"refs/heads/{branch}"):
        _run([_GIT, "-C", str(work), "checkout", "-q", branch])
    elif ref_exists(f"refs/remotes/origin/{branch}"):
        _run([_GIT, "-C", str(work), "checkout", "-q", "-b", branch, f"origin/{branch}"])
    else:
        _run([_GIT, "-C", str(work), "checkout", "-q", "-b", branch, "origin/main"])
    return work


def ensure_branch(repo: str, branch: str) -> None:
    """Make sure the learner branch exists and is checked out locally."""
    _ensure_workdir(repo, branch)


def commit_snapshot(repo: str, branch: str, files: dict[str, str], message: str) -> bool:
    """Write ``files`` into the branch and commit+push if anything changed.

    Returns True if a commit was created.
    """
    work = _ensure_workdir(repo, branch)
    for name, content in files.items():
        target = work / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
    _run([_GIT, "-C", str(work), "add", "-A"])
    status = _run([_GIT, "-C", str(work), "status", "--porcelain"], timeout=10)
    if not status.stdout.strip():
        return False
    _run([_GIT, "-C", str(work), *_GIT_IDENTITY, "commit", "-q", "-m", message])
    _run([_GIT, "-C", str(work), "push", "-q", "origin", branch])
    return True


def read_branch_files(repo: str, branch: str) -> dict[str, str]:
    """Read the current files of a branch from its working directory."""
    work = _workdir(repo, branch)
    if not (work / ".git").exists():
        return {}
    result: dict[str, str] = {}
    for path in work.iterdir():
        if path.is_file():
            result[path.name] = path.read_text(encoding="utf-8")
    return result


def read_main_files(repo: str) -> dict[str, str]:
    """Read the current files of the main branch (teacher's latest exercise)."""
    _ensure_workdir(repo, "main")
    return read_branch_files(repo, "main")


def branch_updated(repo: str, branch: str) -> bool:
    """Whether ``main`` has advanced past ``branch`` (main is not its ancestor).

    A learner is "up to date" while their branch still contains main; once the
    teacher pushes changes to main, main stops being an ancestor of the branch.
    """
    work = _ensure_workdir(repo, branch)
    ancestor = subprocess.run(
        [_GIT, "-C", str(work), "merge-base", "--is-ancestor", "origin/main", branch],
        capture_output=True,
        text=True,
        timeout=10,
    )
    return ancestor.returncode != 0


def rebase_branch(repo: str, branch: str) -> tuple[bool, bool]:
    """Rebase ``branch`` onto the latest ``main``.

    Returns (ok, conflicted). On success the branch is force-pushed; on conflict
    the rebase is aborted so the branch is left untouched.
    """
    work = _ensure_workdir(repo, branch)
    rebase = subprocess.run(
        [_GIT, "-C", str(work), *_GIT_IDENTITY, "rebase", "origin/main"],
        capture_output=True,
        text=True,
        timeout=_PUSH_TIMEOUT,
    )
    if rebase.returncode != 0:
        _run([_GIT, "-C", str(work), "rebase", "--abort"], timeout=10)
        return False, True
    _run([_GIT, "-C", str(work), "push", "-q", "--force-with-lease", "origin", branch])
    return True, False


def update_main(repo: str, files: dict[str, str], message: str) -> None:
    """Commit new student-facing files onto ``main`` (teacher update)."""
    branch = "main"
    work = _ensure_workdir(repo, branch)
    for name, content in files.items():
        target = work / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
    _run([_GIT, "-C", str(work), "add", "-A"])
    status = _run([_GIT, "-C", str(work), "status", "--porcelain"], timeout=10)
    if not status.stdout.strip():
        return
    _run([_GIT, "-C", str(work), *_GIT_IDENTITY, "commit", "-q", "-m", message])
    _run([_GIT, "-C", str(work), "push", "-q", "origin", "main"])


def remove_repo(repo: str) -> None:
    """Delete a repository and its working copies (destructive)."""
    shutil.rmtree(_bare_dir(repo), ignore_errors=True)
    shutil.rmtree(_workdir(repo, "main"), ignore_errors=True)
