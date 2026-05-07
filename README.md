# Vibe Board — Figma plugin

Imports a saved Vibe Board (share URL) into the current Figma / FigJam page as two side-by-side direction frames, each containing grouped image tiles.

## Install (development)

1. In Figma: **Menu → Plugins → Development → Import plugin from manifest…**
2. Pick `manifest.json` from this repo.
3. The plugin shows up under **Plugins → Development → Vibe Board**.

No build step — this plugin runs the raw `code.js` / `ui.html` in the folder.

## Use

1. In Vibe Board, click **Save & share** to persist your curated boards. The button copies a share URL like `https://<your-deploy>/boards/<id>`.
2. In Figma, open **Plugins → Development → Vibe Board**.
3. Paste the URL into the Share URL field, click **Import**.
4. Two frames are created on the current page (one per direction) with image tiles laid out by group.

## Notes

- The plugin fetches `/api/boards/<id>` (a public JSON endpoint). Network access is required.
- Images come from the Are.na CDN and Unsplash via `figma.createImageAsync`. Broken images render as a placeholder tile; the rest of the board still imports.
- Only the `/boards/<id>` URL structure is recognized. You can also paste the JSON URL directly (`/api/boards/<id>`).
- Layout: each direction gets its own frame (title + tension-side mood summary + 3-column grid of references). The two directions sit side-by-side with the brief's `tension` rendered as a header above them.

## Updating the plugin

If you pull a newer version of this repo while the plugin is loaded in Figma:

1. Plugins → Development → Vibe Board → click the gear icon → **Reload**.
2. Re-run the plugin. Figma picks up the latest `code.js` / `ui.html`.

If you hit "An error occurred while running this plugin" after an update, that almost always means the plugin is running stale code from before a schema change. Reload it.
