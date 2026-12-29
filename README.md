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

From a clean `main`:

```sh
npm run release
```

This bumps the patch version, commits, tags and pushes. For a minor or major
release, run `npm version minor` (or `major`) and `git push --follow-tags`.

Every push to `main` runs `.github/workflows/publish.yml`, which tests and then
publishes if the version in `package.json` isn't on npm yet. Pushes without a
version bump only run the tests. The workflow authenticates with short-lived
OIDC credentials ([trusted publishing](https://docs.npmjs.com/trusted-publishers)),
so no npm token is stored in GitHub.

### One-time setup

Needs npm 11.15+ and 2FA on your npm account.

```sh
npm login
npm publish # the package must exist before it can trust a workflow
npm trust github new-npm-mono-rr --repo raghurana/simple-npm-ws-monorepo-factory --file publish.yml --allow-publish
```

Release through the workflow within 2 days, or npm expires the trust. Then, in
the package's npm settings under **Publishing access**, choose **Require
two-factor authentication and disallow tokens**.
