# ATLAS

A vertical livestream headquarters. One world, one team.

The stage is 1080×1920. A canvas Earth turns, and each country that checks in is pinned on its real place. The show is driven from a local simulator on this computer. TikTok is not connected.

## Run

```bash
npm install
npm run dev:live
```

- Overlay: http://localhost:5174/atlas
- Controls: http://localhost:5174/admin
- Capture window: http://localhost:5174/atlas?capture=1

The socket listens on `ws://127.0.0.1:8787`.

## Test

```bash
npm test -- tests/atlas.test.ts
```
