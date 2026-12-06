# Week 10 AI usage report

## Tools

- **ChatGPT (GPT-6):** Used by @Magel0n for course-requirement lookup, transcript analysis, repository/source inspection, and drafting and cross-checking the Week 10 documentation.

This report records the AI use supported by the Week 10 closeout work. It does not infer tool use by other team members where the reviewed Week 10 artifacts do not record it.

## How we used them

ChatGPT was asked to compare the customer transcript with the existing handoff package, UAT definitions, thresholds, decisions, product source, and Assignment 10 requirements. It helped identify decisions that needed durable records, distinguish customer-agreed future behavior from the behavior present in the published release, and draft the meeting report, final report, reflection, AI-use record, retrospective, and customer-facing links.

The transcript was treated as the source for customer statements and meeting outcomes. Product claims were checked against the tagged source and existing docs; UAT statuses were checked against the customer's explicit verdicts in the transcript. Generated text was reviewed and revised before being committed. No AI-generated product code or test results are claimed in this closeout.

## What worked

Using the transcript and repository files together made it possible to connect customer decisions to the correct maintained records and identify gaps between the live meeting observation and source comments. The tool also accelerated the cross-linking and structure of the final documentation.

## What did not work

Initial drafts could overstate what the source code proved or miss historical identifier/link inconsistencies. For example, the customer observed folder-export rows that did not match the folder-level behavior described in source comments. The documentation therefore records this as an unresolved discrepancy rather than treating a code comment as runtime evidence. A separate audit also found duplicated decision identifiers in the existing records; those identifiers and their Week 9 citations were corrected before the new decisions were added.

Every factual statement still required checking against the transcript, the repository, or the course requirements. AI output was used as a drafting and analysis aid, not as evidence that an action, test, deletion, or deployment had occurred.
