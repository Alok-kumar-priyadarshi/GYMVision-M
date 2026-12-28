# Scripts

| File | What it does |
|---|---|
| `get-mediapipe.mjs` | Puts the MediaPipe files and the pose model into `public/mediapipe/` |

It runs by itself after `npm install`. To run it by hand, in `frontend/`:

```powershell
node scripts/get-mediapipe.mjs
```

The files are then loaded from our own website and not from Google. The script checks that the downloaded model is exactly the expected file.
