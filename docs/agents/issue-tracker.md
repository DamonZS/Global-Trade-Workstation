# Issue tracker: GitHub

This repository stores issues and PRDs in GitHub Issues for `DamonZS/Global-Trade-Workstation`. Use the `gh` CLI for all issue operations.

The local checkout also has a Gitee `origin`, so commands must pass `--repo DamonZS/Global-Trade-Workstation` explicitly instead of inferring the target from the default remote.

External pull requests are not a triage request surface. Do not add external PRs to issue-triage queues unless this configuration is changed explicitly.

## Conventions

- **Create an issue**: `gh issue create --repo DamonZS/Global-Trade-Workstation --title "..." --body "..."`. Use a body file for multiline Markdown.
- **Read an issue**: `gh issue view <number> --repo DamonZS/Global-Trade-Workstation --comments` and retrieve labels with JSON output when needed.
- **List issues**: `gh issue list --repo DamonZS/Global-Trade-Workstation --state open --json number,title,body,labels,comments`. Add `--label` and `--state` filters as needed.
- **Comment on an issue**: `gh issue comment <number> --repo DamonZS/Global-Trade-Workstation --body "..."`.
- **Apply or remove labels**: `gh issue edit <number> --repo DamonZS/Global-Trade-Workstation --add-label "..."` or `--remove-label "..."`.
- **Close an issue**: `gh issue close <number> --repo DamonZS/Global-Trade-Workstation --comment "..."`.

## Skill terminology

When a skill says **publish to the issue tracker**, create a GitHub issue in this repository.

When a skill says **fetch the relevant ticket**, run `gh issue view <number> --repo DamonZS/Global-Trade-Workstation --comments` and include its labels.
