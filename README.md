# everything

Local-first media loader SPA (URL-addressable via client-side routing) built with React + Vite.

## Features
- Paste import (text URLs and base64 data URIs) + clipboard files
- Drag & drop files
- File picker import
- URL import
- Responsive media grid
- Search + sorting + starring
- Per-item actions: delete, persistent save, download
- Persistence strategy: OPFS (modern) -> IndexedDB fallback -> localStorage fallback

## Scripts
- `npm run dev`
- `npm run test`
- `npm run build`

Cross-platform build wrappers:
- `scripts/build.sh`
- `scripts/build.bat`
- `scripts/build.ps1`

## Delivery artifacts
After build, create archives:

```bash
mkdir -p artifacts
zip -r artifacts/source-repo.zip . -x "node_modules/*" "dist/*" "artifacts/*"
zip -r artifacts/built-project.zip dist
```

Run built output:

```bash
cd dist
python -m http.server
```
