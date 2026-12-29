# new-npm-mono-rr

Scaffolds an npm workspaces TypeScript monorepo in the current directory.
Requires Node.js 22+, npm, Git, tar and network access to GitHub.

## Usage

```sh
mkdir my-new-app && cd my-new-app
npx new-npm-mono-rr
```

Existing files, such as notes in `.docs/`, are left alone. If any template file
already exists, the CLI lists the conflicts and writes nothing. The project is
named after the directory, made npm-safe (`My App` becomes `my-app`). The CLI
then runs `git init` and `npm ci`. To add an app, run `npm run new:cli`.

## Templates

`templates.json` maps template names to a public GitHub repository and a full commit SHA. `basic` is the default; select another with `npx new-npm-mono-rr <name>`. Templates need a current `package-lock.json`.

To pick up upstream template changes, update the SHA and publish a new version.

## Publishing

```sh
npm login
npm version patch
npm publish
```

`npm publish` runs the tests first, which scaffold and install the real template.
