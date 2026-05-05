# Current Vibe Board — Figma Plugin

This plugin imports a saved Vibe Board into Figma as two side-by-side direction frames, ready to drop into a deck or working file.

> Vibe Board lives at **https://current-vibe-board.vercel.app** — generate two AI-curated mood board directions from a brief, save & share, then run this plugin to land them in Figma.

---

## Installing the plugin (one-time, ~3 minutes)

You need:
- **Figma desktop app** (the plugin doesn't work in Figma's browser version — download it from [figma.com/downloads](https://www.figma.com/downloads/) if you don't have it).
- **An account on this GitHub repo's organization.** If you can read this page, you're already in.

### Step 1 — Download the plugin

1. At the top of this repo page, click the green **`Code`** button.
2. In the dropdown, click **`Download ZIP`** at the bottom.
3. The file `current-vibe-board-figma-plugin-main.zip` lands in your Downloads folder.
4. **Double-click the ZIP** to unzip it. You'll get a folder named `current-vibe-board-figma-plugin-main/`.
5. **Move the unzipped folder somewhere stable** — *not* Downloads (it gets cleaned out by macOS). Good homes: `~/Documents/figma-plugins/` or `~/Library/Application Support/Figma/plugins/`. The plugin reads from this exact folder every time you run it, so don't move/rename/delete it after this step.

### Step 2 — Import into Figma

1. **Open Figma desktop**.
2. Open any file (a scratch one is fine).
3. Top menu: **Plugins → Development → Import plugin from manifest…**
 - If you don't see "Development" — open **Plugins → Manage plugins…** first, then look in the left sidebar for **Development**.
4. A file picker opens. Navigate to the folder you saved in Step 1, **select the file `manifest.json`**, click **Open**.
5. Done. The plugin is now installed for you. You'll find it under **Plugins → Saved plugins → Current Vibe Board** from now on.

---

## Using the plugin (every time you import a board)

1. **Generate a board on the website**. Open https://current-vibe-board.vercel.app, fill out the brief, click **Generate Vibe Board**, wait ~30 seconds.
2. **Curate the boards** if you want — drag references between Direction A and B, edit titles and mood summaries, dismiss anything off-brief.
3. **Click `Save & share`** at the top of the boards. The button changes to "link copied" — Figma needs this URL.
4. **Open Figma desktop**, open the file you want the boards in.
5. **Plugins → Saved plugins → Current Vibe Board** to launch the plugin.
6. **Paste the share URL** into the input box.
7. Click **`Import`**.
8. Wait ~10–20 seconds. Two direction frames appear on the current page with a **TENSION** banner above them. The plugin auto-zooms to fit.

That's it.

---

## When something goes wrong

### "Failed to fetch" or "Couldn't load board"

The plugin couldn't reach the Vibe Board server. Things to check:
- You're online (the plugin needs internet to fetch the board JSON and the reference images).
- The share URL is correct — copy it again from the **Save & share** button on the website.
- https://current-vibe-board.vercel.app loads in your browser. If the website itself is down, the plugin can't fetch from it. Ping #design-ops.

### "An error occurred while running this plugin"

This is Figma's generic crash message. Steps:
1. Close the plugin window. **Plugins → Saved plugins → Current Vibe Board → run again**.
2. If it crashes a second time: **Plugins → Manage plugins… → Development → Current Vibe Board → click the ⟳ reload icon**, then run again.
3. If it still crashes, check that the folder you put the plugin in (Step 1.5) hasn't been moved or deleted. Figma remembers the exact disk path; moving the folder breaks the link.

### "Plugin needs to be updated" message in Figma

A new version of the plugin has shipped to this repo. Re-download the ZIP, replace your old folder with the new one (same path), and Figma will pick it up next launch.

### Plugin window opens but is blank or stuck

Figma desktop sometimes wedges. Quit Figma fully (`⌘ Q` on Mac, not just close the window), reopen, try again.

### URL says "is not a valid URL"

Make sure the URL starts with `https://current-vibe-board.vercel.app/boards/...` — that's the share URL from the **Save & share** button. The home page URL won't work; only board URLs (the ones with `/boards/<id>` in them) are importable.

---

## Updating the plugin

When a new version is announced internally:

1. Come back to this repo, click `Code` → `Download ZIP` again.
2. Unzip and **replace** the contents of your existing plugin folder with the new files (don't move the folder itself — just the files inside it).
3. In Figma: **Plugins → Manage plugins → Development → Current Vibe Board → ⟳ Reload**.
4. Run the plugin once. Confirm it works on a known-good share URL.

---

## What's in this repo (for the curious)

- **`manifest.json`** — Figma's plugin descriptor. Tells Figma which JavaScript file to run, which domains to allow, whether to use the desktop UI, etc.
- **`code.js`** — The plugin's logic. Fetches a saved Vibe Board's JSON, builds the direction frames + tile grid in Figma. Plain JavaScript, no build step.
- **`ui.html`** — The little dialog window that asks for the share URL.
- **`icon.png`** — The 128 × 128 plugin icon (Current logomark).

If you read JavaScript and want to fix something, `code.js` is well-commented and self-contained.

---

## Need help

Slack #design-ops, or DM the owner of this repo.
