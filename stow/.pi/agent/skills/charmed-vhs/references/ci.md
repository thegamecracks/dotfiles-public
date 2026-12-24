# vhs in CI and tests

How to validate and render tapes in CI with vhs 2.0.1, and how to use tapes
as golden-file or screenshot fixtures. Read this before adding vhs to a
pipeline or a test suite.

## Validating

Pass existing readable files to `vhs validate`: v2.0.1 silently skips
unreadable or missing paths, and does not expand a quoted glob itself. Have
CI fail if its file list is empty or a tape is unreadable before calling the
validator.

```sh
set -euo pipefail
shopt -s nullglob
tapes=(./*.tape)
(( ${#tapes[@]} > 0 )) || { echo "no tapes found" >&2; exit 1; }
for t in "${tapes[@]}"; do
  [[ -r $t ]] || { echo "unreadable: $t" >&2; exit 1; }
done
vhs validate "${tapes[@]}"
```

## Rendering

Render in a job that has ffmpeg. A failed ffmpeg encode makes vhs exit non
zero. VHS 2 no longer needs ttyd or Chrome. The
[official v3 action](https://github.com/charmbracelet/vhs-action) runs VHS v2:

```yaml
- uses: charmbracelet/vhs-action@6fea400323cf4e8b00984216b7ecd91c17f7a071 # v3.0.0
  with:
    version: v2.0.1
    path: demo.tape
```

The action's `version` defaults to `latest`, and it installs the latest
ffmpeg itself. It requires VHS v2 or later; pin `vhs-action@v2` only for older
VHS releases. Pinning ffmpeg needs your own install step or a container image.

## Golden files and screenshots

For text assertions, add `Output golden.txt` and diff it against a committed
copy. For deterministic screenshots in tests, `Set Theme` to a fixed theme,
`Set FontFamily` to a font you ship, `Hide` the setup, and compare the
`Screenshot` output. Theme and font are not enough on their own: pin the vhs
and ffmpeg versions in CI, set `Width` and `Height` explicitly, feed the
program fixed input data, and `Wait` on drawn text rather than `Sleep` so
timing differences do not change the frame. Treat all of those as inputs to
the fixture.
