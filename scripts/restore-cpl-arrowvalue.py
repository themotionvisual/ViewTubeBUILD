from pathlib import Path

path = Path("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
src = path.read_text()
needle = 'const [migrationVideoId, setMigrationVideoId] = React.useState("video-1")'
if 'const [arrowValue, setArrowValue]' in src:
    print('already applied')
    raise SystemExit(0)
if needle not in src:
    raise SystemExit('anchor not found')
insert = (
    needle
    + "\n"
    + '  const [arrowValue, setArrowValue] = React.useState("ONE")\n'
    + '  const [sideValue, setSideValue] = React.useState("LOW")\n'
    + '  const [counterValue, setCounterValue] = React.useState(24)\n'
    + '  const options = ["ONE", "TWO", "THREE"] as const'
)
src = src.replace(needle, insert, 1)
path.write_text(src)
print('patched', path)
