/* Vibe Board — local Figma plugin (plain JS, no build step).
 * Reads a Vibe Board share URL, fetches its JSON snapshot, and builds
 * a pair of frames in the current page — one per AI direction.
 *
 * To install: Figma → Menu → Plugins → Development → Import plugin from manifest…
 */

figma.showUI(__html__, { width: 360, height: 240 });

const TILE = 160;
const GAP = 12;
const COLS = 3;
const DIRECTION_GAP = 80;

figma.ui.onmessage = async (msg) => {
  if (msg.type === "close") {
    figma.closePlugin();
    return;
  }
  if (msg.type !== "import") return;

  try {
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    await figma.loadFontAsync({ family: "Inter", style: "Medium" });

    const jsonUrl = toJsonUrl(msg.url);
    notify("Fetching board…");
    const res = await fetch(jsonUrl);
    if (!res.ok) {
      throw new Error(
        `Couldn't load board (HTTP ${res.status}). Is the share URL correct?`,
      );
    }
    const snapshot = await res.json();
    const boards = snapshot && snapshot.state && snapshot.state.boards;
    if (!Array.isArray(boards) || boards.length !== 2) {
      throw new Error(
        "Snapshot doesn't contain two directions. The share URL may be from an old or broken save.",
      );
    }

    notify("Loading images…");
    const directionNodes = [];
    for (let i = 0; i < boards.length; i++) {
      const node = await buildDirection(boards[i], i);
      directionNodes.push(node);
    }

    const root = figma.createFrame();
    root.name = `${titleOf(snapshot)} — Vibe Board`;
    root.layoutMode = "VERTICAL";
    root.primaryAxisSizingMode = "AUTO";
    root.counterAxisSizingMode = "AUTO";
    root.itemSpacing = 32;
    root.paddingTop = 48;
    root.paddingBottom = 48;
    root.paddingLeft = 48;
    root.paddingRight = 48;
    root.fills = [{ type: "SOLID", color: { r: 0.98, g: 0.98, b: 0.96 } }];

    if (snapshot.tension) {
      root.appendChild(
        await makeText(`TENSION  ·  ${snapshot.tension}`, 11, "Medium", 1200),
      );
    }

    const directionsRow = figma.createFrame();
    directionsRow.layoutMode = "HORIZONTAL";
    directionsRow.primaryAxisSizingMode = "AUTO";
    directionsRow.counterAxisSizingMode = "AUTO";
    directionsRow.itemSpacing = DIRECTION_GAP;
    directionsRow.fills = [];
    for (const n of directionNodes) directionsRow.appendChild(n);

    root.appendChild(directionsRow);

    figma.currentPage.appendChild(root);
    figma.currentPage.selection = [root];
    figma.viewport.scrollAndZoomIntoView([root]);

    notify(`Imported ${boards.length} directions.`);
    setTimeout(() => figma.closePlugin("Imported"), 800);
  } catch (err) {
    console.error("[Vibe Board] import failed:", err);
    notify(err && err.message ? err.message : "Import failed.", true);
  }
};

async function buildDirection(board, index) {
  const frame = figma.createFrame();
  frame.name = `Direction ${String.fromCharCode(65 + index)} — ${board.title || "Untitled"}`;
  frame.layoutMode = "VERTICAL";
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "AUTO";
  frame.itemSpacing = 16;
  frame.paddingTop = 32;
  frame.paddingBottom = 32;
  frame.paddingLeft = 32;
  frame.paddingRight = 32;
  frame.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];

  const directionWidth = TILE * COLS + GAP * (COLS - 1);

  frame.appendChild(
    await makeText(
      `DIRECTION ${String.fromCharCode(65 + index)}`,
      9,
      "Medium",
      directionWidth,
    ),
  );
  frame.appendChild(
    await makeText(board.title || "Untitled", 22, "Medium", directionWidth),
  );
  if (board.moodSummary) {
    frame.appendChild(
      await makeText(board.moodSummary, 11, "Regular", directionWidth),
    );
  }

  const selections = (board.groups && board.groups.coreMood) || [];
  if (selections.length > 0) {
    frame.appendChild(await buildGrid(selections, directionWidth));
  }

  return frame;
}

async function buildGrid(selections, width) {
  const grid = figma.createFrame();
  grid.name = "Core Mood";
  grid.layoutMode = "HORIZONTAL";
  grid.layoutWrap = "WRAP";
  grid.primaryAxisSizingMode = "FIXED";
  grid.counterAxisSizingMode = "AUTO";
  grid.resize(width, 100); // height auto-grows because counterAxis is AUTO
  grid.itemSpacing = GAP;
  grid.counterAxisSpacing = GAP;
  grid.fills = [];

  for (const sel of selections) {
    const tile = await buildTile(sel);
    grid.appendChild(tile);
  }
  return grid;
}

async function buildTile(selection) {
  const tile = figma.createFrame();
  tile.name = (selection && selection.descriptor) || "Reference";
  tile.layoutMode = "VERTICAL";
  tile.primaryAxisSizingMode = "AUTO";
  tile.counterAxisSizingMode = "FIXED";
  tile.resize(TILE, TILE);
  tile.itemSpacing = 6;
  tile.fills = [];

  const candidate = (selection && selection.candidate) || {};
  const rect = figma.createRectangle();
  rect.resize(TILE, TILE);
  rect.fills = [{ type: "SOLID", color: { r: 0.92, g: 0.92, b: 0.9 } }];
  if (candidate.imageUrl) {
    try {
      const image = await figma.createImageAsync(candidate.imageUrl);
      rect.fills = [
        { type: "IMAGE", scaleMode: "FILL", imageHash: image.hash },
      ];
    } catch (err) {
      console.warn("[Vibe Board] image load failed:", candidate.imageUrl, err);
      // Keep the placeholder fill set above.
    }
  }
  tile.appendChild(rect);

  if (selection.descriptor) {
    tile.appendChild(await makeText(selection.descriptor, 10, "Medium", TILE));
  }
  return tile;
}

async function makeText(content, size, weight, width) {
  const t = figma.createText();
  t.fontName = { family: "Inter", style: weight };
  t.fontSize = size;
  t.characters = String(content);
  t.textAutoResize = "HEIGHT";
  if (width) t.resize(width, t.height);
  t.fills = [{ type: "SOLID", color: { r: 0.04, g: 0.04, b: 0.04 } }];
  return t;
}

// Rewrite /boards/<id> → /api/boards/<id>. Figma's plugin sandbox doesn't
// expose the global `URL` constructor, so we do plain string surgery.
function toJsonUrl(input) {
  const trimmed = String(input || "").trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error(
      `"${input}" doesn't look like a URL. Paste the share link starting with https://`,
    );
  }
  if (/\/api\/boards\/[^/?#]+/.test(trimmed)) {
    return trimmed; // already the JSON endpoint
  }
  if (/\/boards\/[^/?#]+/.test(trimmed)) {
    return trimmed.replace(/\/boards\/([^/?#]+)/, "/api/boards/$1");
  }
  throw new Error(
    `"${input}" doesn't contain /boards/<id>. Paste a share URL from the Save & share button.`,
  );
}

function titleOf(snapshot) {
  try {
    const b = snapshot.state.boards[0];
    return b && b.title ? b.title : "Vibe Board";
  } catch (_e) {
    return "Vibe Board";
  }
}

function notify(text, error) {
  figma.ui.postMessage({
    type: "status",
    text: text,
    error: !!error,
    loading: !error && text && !text.startsWith("Imported"),
  });
}
