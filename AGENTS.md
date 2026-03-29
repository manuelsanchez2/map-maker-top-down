# AGENTS.md

## Purpose

This repository contains a Svelte 5 + TypeScript map maker for stylized quest maps, dungeon routes, and cave layouts. The app follows the product brief in `INSTRUCTIONS.md` and uses the provided `example.png` as the visual benchmark for the parchment palette, soft corridor rendering, and marker emphasis.

## Stack

- Runtime: Vite
- UI: Svelte 5
- Language: TypeScript
- Rendering: SVG

## Main Commands

- `npm install`
- `npm run dev`
- `npm run build`
- `npm run check`

## Architecture

### App Shell

- `src/App.svelte`
  Manages the top toolbar, level tabs, global keyboard shortcuts, and export actions.

### Components

- `src/lib/components/MapCanvas.svelte`
  Owns SVG rendering, pan and zoom behavior, path and area drafting, entity dragging, and tool-driven interactions.
- `src/lib/components/Marker.svelte`
  Renders stylized SVG markers and icon variants.
- `src/lib/components/PathEditor.svelte`
  Shows draft path and area previews plus completion controls.
- `src/lib/components/Sidebar.svelte`
  Exposes tool selection, marker library, brush controls, grid toggle, and level creation.
- `src/lib/components/Inspector.svelte`
  Edits level names, map size, selected marker/path/area metadata, and exposes the scene tree.

### Stores

- `src/lib/stores/editor.ts`
  Central source of truth for levels, active level, selection, tools, and undo/redo history.

Store responsibilities:

- `mapStore`
  All levels and their paths, areas, markers, and viewport state.
- `markerStore`
  Derived view of markers for the active level.
- `toolStore`
  Current tool, marker type, area shape mode, path mode, swatch color, path thickness, and grid toggle.
- `historyStore`
  Snapshot-based undo/redo stacks.

### Shared Types And Utilities

- `src/lib/types.ts`
  Editor domain types.
- `src/lib/utils.ts`
  Shared geometry helpers, SVG smoothing, color helpers, ID generation, and export helpers.

## Data Model

Each level contains:

- `size`: editable map width and height
- `paths`: smoothed corridors or routes
- `areas`: pale filled regions with a `shape` mode of `freeform`, `rectangle`, or `circle`
- `markers`: metadata-bearing map points
- `viewport`: per-level pan and zoom state

The current export payload is a snapshot containing:

- `levels`
- `activeLevelId`
- `selection`

## Interaction Model

- Tabs switch between levels.
- Map width and height can be changed per level from the inspector.
- `Path` tool adds smoothed corridor points.
- `Path` tool supports both point-by-point drawing and a brush mode that commits on mouse release.
- `Area` tool can draw freeform regions, rectangles, or circles.
- `Marker` tool places typed markers using the active color.
- The scene tree in the inspector can select markers, paths, and areas.
- Scene-tree groups support manual reordering through per-item up/down controls.
- Scene tree selection is reflected on the canvas with a visible selected outline for paths and areas.
- Dragging a selected entity on the canvas moves it.
- Arrow keys move the selected entity, and `Shift` with arrows moves it faster.
- `Cmd+Delete`, `Cmd+Backspace`, `Shift+Delete`, and `Shift+Backspace` delete the current selection.
- `Move` pans the canvas when dragging empty space.
- `Select` focuses an entity for editing in the inspector.
- `Delete` removes markers, paths, or areas on click.
- `Ctrl+Z` / `Cmd+Z` performs undo.
- `Ctrl+Y` or `Shift+Cmd+Z` performs redo.

## Rendering Notes

- The look intentionally favors warm sand and parchment tones.
- Paths are rendered in layered strokes to imitate the soft, pale corridors visible in `example.png`.
- Markers use compact inline SVG glyphs instead of external icon packages.
- SVG export is converted to PNG client-side through a temporary canvas.

## Maintenance Notes

- Keep new features within the existing editor store rather than introducing disconnected local state.
- Preserve the seeded multi-level data unless there is a product reason to remove it; it doubles as a visual regression sample.
- If exports or interactions change, update this file so future work can use it as the primary technical reference.
