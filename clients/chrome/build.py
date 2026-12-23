"""Build the unpacked Chrome distribution from this directory."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
root = Path(__file__).resolve().parent
files = sorted((root / 'extension').glob('*'))
files += [root / name for name in ('README.md','Start.cmd','gateway.mjs','server.mjs','test.mjs','voice.test.mjs','build.py')]
with ZipFile(root / 'SkyMan-Chrome.zip', 'w') as archive:
    for path in files:
        if path.suffix in ('.png','.js','.css','.html','.json','.mjs','.md','.cmd','.py'):
            archive.writestr(ZipInfo(path.relative_to(root).as_posix()), path.read_bytes(), ZIP_DEFLATED)
    license = next(p for p in (root/'LICENSE', root.parent.parent/'LICENSE') if p.exists())
    archive.writestr(ZipInfo('LICENSE'), license.read_bytes(), ZIP_DEFLATED)
