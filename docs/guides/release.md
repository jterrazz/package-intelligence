# Release

Publishing takes one gesture: the maintainer creates a GitHub Release. The npm package
`@jterrazz/intelligence` is all this repository ships.

## A merge publishes nothing

`check.yaml` runs on every pull request and every push to `main`: build, lint, tests and mutation. A green `main`
could be published. It is not, so you can merge without an app noticing.

## Publish a version

These steps are the maintainer's.

1. **Merge the change**, and wait for `main` to be green.
2. **Raise `version`** in `package.json` and the lockfile, on `main`.
3. **Rehearse it.** This runs the checks on Linux, as the release will. It needs Docker.

    ```sh
    make rehearse
    ```

    It exits 0. [A rehearsal on Linux](https://github.com/jterrazz/package-typescript/blob/main/docs/reference/commands.md#a-rehearsal-on-linux)
    says what it covers.

4. **Tag it** `vX.Y.Z`, and create the GitHub Release from the tag.

`publish.yaml` then builds the package and publishes it to npm with provenance, a public record of which commit
built it.

Never raise the version in a feature branch. Two branches open at once would claim the same number.

## When a release is a major

When an app that upgrades has something to change: an import removed, a type made narrower, or a lint rule
renamed. Say so in the release notes, since that is where people look before upgrading.

## What is in the package

The compiled `dist/` with its types, `package.json`, the README and the license. The sources, tests and this
manual stay here.

## Next

- [Test](test.md) details what runs before a release.
- [Architecture](../concepts/architecture.md#four-imports-so-you-carry-only-what-you-use) lists the imports a release
  must keep.
