"""Shared fixtures for the test suite."""

import pytest

from app import gitstore


@pytest.fixture(autouse=True)
def _isolate_git_repos(tmp_path):
    """Point the hosted-git repos directory at a per-test temp location.

    Tests upload exercises, which create git repositories; without isolation
    those would accumulate under ``app/repos`` in the source tree.
    """
    previous = gitstore.REPOS_DIR
    gitstore.REPOS_DIR = tmp_path / "repos"
    yield
    gitstore.REPOS_DIR = previous
