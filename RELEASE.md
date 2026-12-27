# Local release workflow

Use Node.js 22+, Git and tar. Run commands in the develop worktree.
Use an absolute output directory on the same volume, outside all repositories and wallpaper folders.
The optional final argument for dev and rc is the absolute Wallpaper Engine myprojects directory.

## Development

Run `node tools/stage.cjs dev 3.0.1 <output> [myprojects]` to test current edits.
The build receives a unique directory. A previous local DEV install is backed up there.
The manifest records the base commit and hashes of the files built from the working tree.

## Release candidate

Update the changelog, README and demo version together. Commit reviewed changes on develop.
Create a local tag such as `git tag v3.0.1-rc.1 HEAD`. Then run
`node tools/stage.cjs rc 3.0.1-rc.1 <output> [myprojects]`.
The builder exports only the tagged commit. The RC includes a marked demo and a separate
wallpaper with no Workshop ID. Keep each candidate immutable. Fixes go on develop and
receive the next candidate number. Test the actual candidate in Wallpaper Engine and check
the standalone demo, sound, keyboard, touch, weather fallback and performance.

## Production

After acceptance, fast-forward main to the exact candidate commit and tag the stable version
on that commit. Run `node tools/stage.cjs production 3.0.1 <output>` from the development
worktree. This creates local artifacts only. Compare the candidate and production manifests.
For the same commit, only the title in project.json should differ in the wallpaper.
The demo footer also loses the candidate suffix.

Distribution is separate. Review each destination before publishing. Push only the intended
branch and tag, never all local tags. GitHub Pages serves the contents of site/ from gh-pages.
For Steam, back up the existing Workshop project and preserve its project.json association,
description, rating and tags when synchronizing the runtime and settings. Verify the item ID
and use Publish Update in the editor. Never publish from the DEV or RC card.
