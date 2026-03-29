# Stylized Map Creator (Svelte 5)

## Overview

Create a web-based 2D map editor using **Svelte 5** that allows users to
design stylized maps such as dungeon layouts, quest maps, and cave
systems.

The tool should support: - Drawing paths/corridors - Adding markers and
icons - Hover tooltips with metadata - Exporting maps

------------------------------------------------------------------------

## Core Vision

A lightweight, interactive map editor with: - Soft parchment-style
visuals - Smooth paths - Clear markers and icons

------------------------------------------------------------------------

## Map Drawing System

### Path Tool

-   Click to create points
-   Auto-connected paths
-   Smooth curves (Bezier/spline)
-   Adjustable thickness

### Area System

-   Define zones (rooms, regions)
-   Filled shapes with soft edges

------------------------------------------------------------------------

## Marker System

### Marker Types

-   Pin markers
-   Houses
-   Exits/entrances
-   Points of interest
-   Quest markers

### Marker Data

``` ts
type Marker = {
  id: string;
  type: "pin" | "house" | "exit" | "poi";
  position: [number, number];
  color?: string;
  title: string;
  description?: string;
};
```

### Behavior

-   Drag & drop placement
-   Hover tooltip with info
-   Editable metadata

------------------------------------------------------------------------

## Icon System

Include icons for: - Houses - Caves - Stairs - Treasure - NPCs - Shops -
Danger

------------------------------------------------------------------------

## Editor Tools

-   Path tool
-   Marker tool
-   Selection tool
-   Move tool
-   Delete tool

------------------------------------------------------------------------

## UI Layout

    [ Toolbar ]
    [ Sidebar (Icons) ]   [ Map Canvas ]
    [ Inspector Panel ]

### Sidebar

-   Icon library
-   Marker types
-   Color picker

### Inspector

-   Edit marker title
-   Edit description
-   Change icon/color

------------------------------------------------------------------------

## Navigation

-   Zoom in/out
-   Pan map
-   Center view
-   Optional mini-map

------------------------------------------------------------------------

## Styling

-   Parchment/sand background
-   Smooth light paths
-   Rounded edges
-   Subtle shadows

------------------------------------------------------------------------

## Rendering

Use: - SVG (preferred) or Canvas

------------------------------------------------------------------------

## Export

### JSON

``` json
{
  "paths": [],
  "markers": [],
  "areas": []
}
```

### Other

-   PNG export

------------------------------------------------------------------------

## Undo / Redo

-   Ctrl+Z / Ctrl+Y
-   Action history stack

------------------------------------------------------------------------

## Advanced Features (Optional)

-   Snapping to paths
-   Grid toggle
-   Path smoothing
-   Marker clustering
-   Layer system

------------------------------------------------------------------------

## Architecture

### Stores

``` ts
mapStore
markerStore
toolStore
historyStore
```

### Components

-   MapCanvas.svelte
-   Marker.svelte
-   PathEditor.svelte
-   Sidebar.svelte
-   Inspector.svelte

------------------------------------------------------------------------

## Goal

A fast, intuitive map editor for storytelling, game design, and quest
planning.
