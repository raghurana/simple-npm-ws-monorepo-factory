# newmono

Requires Node.js 22+, npm, Git and network access to GitHub.

## Zsh setup

Add this function to `~/.zshrc`. Adjust the path if you keep the scaffold
project elsewhere.

```zsh
function newmono() {
    node "$HOME/Code/Personal/create-npm-ws-monorepo/index.mjs" "$@"
}
```

Open a new terminal or run `source ~/.zshrc` to use it in the current shell.

## Usage

From the desired parent folder:

```sh
newmono loans-review
newmono another-project basic --skip-install
```

Use a lowercase npm name without a scope or path. Existing paths are rejected.
The CLI exports the selected revision into a fresh Git repo, sets the project
name in both npm files, creates `apps/` beside `libs/`, and runs `npm ci`
unless skipped. Git omits empty folders from commits. To add a CLI app later,
run `npm run new:cli` inside the generated repo.

## Templates

Add another key to `templates.json` with a trusted Git repository URL and
full commit SHA. Use `newmono my-project <key>` to select it. To update
`basic`, review the upstream changes and replace its SHA.

Templates should declare `apps/*` and `libs/*` workspaces, leave `apps/`
empty, and include a current npm lockfile with `packages[""]`. Installation
can execute template lifecycle scripts.

Run `npm test` here to check the CLI against the pinned GitHub template.
