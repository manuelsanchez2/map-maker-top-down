import { derived, get, writable } from 'svelte/store';
import type {
  AreaShape,
  HistorySnapshot,
  HistoryState,
  Level,
  MapArea,
  Marker,
  MarkerType,
  PathMode,
  PathSegment,
  Point,
  Selection,
  Tool,
  ToolState
} from '$lib/types';
import {
  createId,
  deepClone,
  DEFAULT_VIEWPORT,
  MIN_WORLD_HEIGHT,
  MIN_WORLD_WIDTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  clamp
} from '$lib/utils';

const LEVEL_ONE: Level = {
  id: 'level-upper-mines',
  name: 'Upper Mines',
  size: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
  viewport: { ...DEFAULT_VIEWPORT, zoom: 1.05 },
  paths: [
    {
      id: createId('path'),
      name: 'Main Corridor',
      thickness: 32,
      color: '#efe49f',
      points: [
        { x: 150, y: 410 },
        { x: 240, y: 430 },
        { x: 360, y: 350 },
        { x: 500, y: 390 },
        { x: 640, y: 385 },
        { x: 760, y: 440 },
        { x: 930, y: 470 },
        { x: 1105, y: 585 }
      ]
    },
    {
      id: createId('path'),
      name: 'North Route',
      thickness: 28,
      color: '#f4e7a8',
      points: [
        { x: 200, y: 360 },
        { x: 340, y: 285 },
        { x: 475, y: 200 },
        { x: 620, y: 230 },
        { x: 790, y: 205 }
      ]
    },
    {
      id: createId('path'),
      name: 'Barracks Branches',
      thickness: 22,
      color: '#ebdd97',
      points: [
        { x: 930, y: 470 },
        { x: 1005, y: 420 }
      ]
    },
    {
      id: createId('path'),
      name: 'Storage Spoke 1',
      thickness: 22,
      color: '#ebdd97',
      points: [
        { x: 1010, y: 505 },
        { x: 1085, y: 420 }
      ]
    },
    {
      id: createId('path'),
      name: 'Storage Spoke 2',
      thickness: 22,
      color: '#ebdd97',
      points: [
        { x: 1055, y: 545 },
        { x: 1130, y: 450 }
      ]
    }
  ],
  areas: [
    {
      id: createId('area'),
      name: 'Collapsed Chamber',
      shape: 'freeform',
      fill: '#e8d895',
      opacity: 0.68,
      points: [
        { x: 80, y: 320 },
        { x: 160, y: 180 },
        { x: 290, y: 170 },
        { x: 330, y: 280 },
        { x: 260, y: 380 },
        { x: 120, y: 390 }
      ]
    },
    {
      id: createId('area'),
      name: 'Barracks Void',
      shape: 'freeform',
      fill: '#ebde9d',
      opacity: 0.58,
      points: [
        { x: 1045, y: 425 },
        { x: 1245, y: 380 },
        { x: 1320, y: 520 },
        { x: 1190, y: 720 },
        { x: 1040, y: 680 },
        { x: 970, y: 540 }
      ]
    }
  ],
  markers: [
    {
      id: createId('marker'),
      type: 'treasure',
      position: [228, 418],
      color: '#cc9c2d',
      title: 'Old Cache',
      description: 'A broken haul cart with salvageable ore and rope.'
    },
    {
      id: createId('marker'),
      type: 'stairs',
      position: [430, 235],
      color: '#a79a56',
      title: 'Lift Platform',
      description: 'A crude lift leading to the quarry ridge.'
    },
    {
      id: createId('marker'),
      type: 'pin',
      position: [500, 470],
      color: '#d8493d',
      title: 'Watch Post',
      description: 'Good sightlines over the lower corridor.'
    },
    {
      id: createId('marker'),
      type: 'pin',
      position: [840, 455],
      color: '#d8493d',
      title: 'Ambush Cut',
      description: 'Tight choke point where encounters tend to happen.'
    },
    {
      id: createId('marker'),
      type: 'exit',
      position: [980, 410],
      color: '#356fce',
      title: 'Drift Exit',
      description: 'Drops into the flooded mines below.'
    },
    {
      id: createId('marker'),
      type: 'quest',
      position: [1085, 690],
      color: '#62b14a',
      title: 'Quest Hook',
      description: 'The foreman vanished near the storage barracks.'
    }
  ]
};

const LEVEL_TWO: Level = {
  id: 'level-sunken-archive',
  name: 'Sunken Archive',
  size: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
  viewport: { ...DEFAULT_VIEWPORT, x: 70, y: 110, zoom: 0.95 },
  paths: [
    {
      id: createId('path'),
      name: 'Flooded Spine',
      thickness: 34,
      color: '#eadb9a',
      points: [
        { x: 180, y: 430 },
        { x: 320, y: 380 },
        { x: 490, y: 400 },
        { x: 630, y: 355 },
        { x: 800, y: 410 },
        { x: 980, y: 390 },
        { x: 1160, y: 445 }
      ]
    },
    {
      id: createId('path'),
      name: 'Reading Room',
      thickness: 24,
      color: '#f1e3aa',
      points: [
        { x: 600, y: 355 },
        { x: 640, y: 240 },
        { x: 760, y: 235 },
        { x: 840, y: 315 }
      ]
    },
    {
      id: createId('path'),
      name: 'Canal Stair',
      thickness: 20,
      color: '#e9d592',
      points: [
        { x: 840, y: 315 },
        { x: 960, y: 250 }
      ]
    }
  ],
  areas: [
    {
      id: createId('area'),
      name: 'Flood Basin',
      shape: 'freeform',
      fill: '#e4d28c',
      opacity: 0.58,
      points: [
        { x: 130, y: 520 },
        { x: 350, y: 470 },
        { x: 520, y: 535 },
        { x: 470, y: 710 },
        { x: 230, y: 760 },
        { x: 120, y: 650 }
      ]
    }
  ],
  markers: [
    {
      id: createId('marker'),
      type: 'cave',
      position: [224, 398],
      color: '#8f6f54',
      title: 'Water Gate',
      description: 'Entry tunnel half submerged in silt.'
    },
    {
      id: createId('marker'),
      type: 'npc',
      position: [710, 240],
      color: '#6b78c2',
      title: 'Archivist Shade',
      description: 'A lingering spirit willing to trade knowledge.'
    },
    {
      id: createId('marker'),
      type: 'danger',
      position: [960, 250],
      color: '#bf4b3c',
      title: 'Cracked Aqueduct',
      description: 'Pressure changes can rupture the wall here.'
    }
  ]
};

const LEVEL_THREE: Level = {
  id: 'level-sanctum',
  name: 'Sanctum',
  size: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
  viewport: { ...DEFAULT_VIEWPORT, x: 120, y: 120, zoom: 1 },
  paths: [
    {
      id: createId('path'),
      name: 'Ritual Walk',
      thickness: 30,
      color: '#efe29f',
      points: [
        { x: 180, y: 500 },
        { x: 330, y: 470 },
        { x: 510, y: 420 },
        { x: 690, y: 335 },
        { x: 880, y: 360 },
        { x: 1070, y: 300 }
      ]
    },
    {
      id: createId('path'),
      name: 'Inner Ring',
      thickness: 20,
      color: '#e5d288',
      points: [
        { x: 600, y: 520 },
        { x: 760, y: 540 },
        { x: 900, y: 480 },
        { x: 860, y: 640 },
        { x: 690, y: 675 },
        { x: 560, y: 610 }
      ]
    }
  ],
  areas: [
    {
      id: createId('area'),
      name: 'Sanctum Bowl',
      shape: 'freeform',
      fill: '#ead994',
      opacity: 0.6,
      points: [
        { x: 450, y: 260 },
        { x: 1100, y: 210 },
        { x: 1190, y: 730 },
        { x: 420, y: 760 }
      ]
    }
  ],
  markers: [
    {
      id: createId('marker'),
      type: 'shop',
      position: [360, 470],
      color: '#c68d39',
      title: 'Pilgrim Camp',
      description: 'A small provisioning camp tucked off the ritual walk.'
    },
    {
      id: createId('marker'),
      type: 'poi',
      position: [720, 560],
      color: '#6ca0c8',
      title: 'Moon Dial',
      description: 'Aligning the rings reveals hidden passages.'
    },
    {
      id: createId('marker'),
      type: 'house',
      position: [1070, 300],
      color: '#9e6f4b',
      title: 'Caretaker Annex',
      description: 'Abandoned rooms once used by the shrine keepers.'
    }
  ]
};

const MAX_HISTORY = 80;

export const mapStore = writable<Level[]>([LEVEL_ONE, LEVEL_TWO, LEVEL_THREE]);
export const activeLevelIdStore = writable<string>(LEVEL_ONE.id);
export const selectionStore = writable<Selection>({ kind: null, id: null });
export const toolStore = writable<ToolState>({
  activeTool: 'select',
  activeMarkerType: 'pin',
  areaShape: 'freeform',
  pathMode: 'points',
  swatchColor: '#d8493d',
  pathThickness: 28,
  showGrid: false
});
export const historyStore = writable<HistoryState>({
  past: [],
  future: []
});

export const activeLevelStore = derived([mapStore, activeLevelIdStore], ([$mapStore, $activeLevelIdStore]) => {
  return $mapStore.find((level) => level.id === $activeLevelIdStore) ?? $mapStore[0];
});

export const markerStore = derived(activeLevelStore, ($activeLevelStore) => $activeLevelStore?.markers ?? []);

export const selectedEntityStore = derived(
  [activeLevelStore, selectionStore],
  ([$activeLevelStore, $selectionStore]) => {
    if (!$activeLevelStore || !$selectionStore.kind) {
      return null;
    }

    if ($selectionStore.kind === 'marker') {
      return $activeLevelStore.markers.find((marker) => marker.id === $selectionStore.id) ?? null;
    }

    if ($selectionStore.kind === 'path') {
      return $activeLevelStore.paths.find((path) => path.id === $selectionStore.id) ?? null;
    }

    return $activeLevelStore.areas.find((area) => area.id === $selectionStore.id) ?? null;
  }
);

function snapshot(): HistorySnapshot {
  return {
    levels: deepClone(get(mapStore)),
    activeLevelId: get(activeLevelIdStore),
    selection: deepClone(get(selectionStore))
  };
}

function applySnapshot(nextSnapshot: HistorySnapshot): void {
  mapStore.set(deepClone(nextSnapshot.levels));
  activeLevelIdStore.set(nextSnapshot.activeLevelId);
  selectionStore.set(deepClone(nextSnapshot.selection));
}

function commit(mutator: (draft: HistorySnapshot) => void): void {
  const before = snapshot();
  const draft = snapshot();
  mutator(draft);
  applySnapshot(draft);

  historyStore.update((current) => ({
    past: [...current.past, before].slice(-MAX_HISTORY),
    future: []
  }));
}

function updateActiveLevel(
  draft: HistorySnapshot,
  mutator: (level: Level) => void
): void {
  const level = draft.levels.find((entry) => entry.id === draft.activeLevelId);

  if (level) {
    mutator(level);
  }
}

function normalizePoints(points: Point[]): Point[] {
  return points.map((point) => ({
    x: point.x,
    y: point.y
  }));
}

export function setActiveTool(tool: Tool): void {
  toolStore.update((current) => ({ ...current, activeTool: tool }));
}

export function setActiveMarkerType(type: MarkerType): void {
  toolStore.update((current) => ({ ...current, activeMarkerType: type, activeTool: 'marker' }));
}

export function setAreaShape(shape: AreaShape): void {
  toolStore.update((current) => ({ ...current, areaShape: shape, activeTool: 'area' }));
}

export function setPathMode(mode: PathMode): void {
  toolStore.update((current) => ({ ...current, pathMode: mode, activeTool: 'path' }));
}

export function setSwatchColor(color: string): void {
  toolStore.update((current) => ({ ...current, swatchColor: color }));
}

export function setPathThickness(thickness: number): void {
  toolStore.update((current) => ({ ...current, pathThickness: thickness }));
}

export function toggleGrid(): void {
  toolStore.update((current) => ({ ...current, showGrid: !current.showGrid }));
}

export function activateLevel(levelId: string): void {
  activeLevelIdStore.set(levelId);
  selectionStore.set({ kind: null, id: null });
}

export function addLevel(): void {
  commit((draft) => {
    const index = draft.levels.length + 1;
    const nextLevel: Level = {
      id: createId('level'),
      name: `Level ${index}`,
      size: { width: WORLD_WIDTH, height: WORLD_HEIGHT },
      viewport: { ...DEFAULT_VIEWPORT },
      paths: [],
      areas: [],
      markers: []
    };

    draft.levels.push(nextLevel);
    draft.activeLevelId = nextLevel.id;
    draft.selection = { kind: null, id: null };
  });
}

export function updateLevelName(name: string): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      level.name = name.trim() || level.name;
    });
  });
}

export function updateLevelSize(width: number, height: number): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      level.size = {
        width: Math.max(MIN_WORLD_WIDTH, Math.round(width)),
        height: Math.max(MIN_WORLD_HEIGHT, Math.round(height))
      };
    });
  });
}

export function setSelection(selection: Selection): void {
  selectionStore.set(selection);
}

export function clearSelection(): void {
  selectionStore.set({ kind: null, id: null });
}

export function addMarker(position: [number, number]): void {
  const tool = get(toolStore);
  const normalizedPosition: [number, number] = [position[0], position[1]];

  commit((draft) => {
    const marker: Marker = {
      id: createId('marker'),
      type: tool.activeMarkerType,
      position: normalizedPosition,
      color: tool.swatchColor,
      title: `${tool.activeMarkerType[0].toUpperCase()}${tool.activeMarkerType.slice(1)} Marker`,
      description: 'Add notes for this point of interest.'
    };

    updateActiveLevel(draft, (level) => {
      level.markers.push(marker);
    });

    draft.selection = {
      kind: 'marker',
      id: marker.id
    };
  });
}

export function addPath(points: Point[]): void {
  if (points.length < 2) {
    return;
  }

  const tool = get(toolStore);
  const normalizedPoints = normalizePoints(points);

  commit((draft) => {
    const path: PathSegment = {
      id: createId('path'),
      name: `Path ${Date.now().toString().slice(-4)}`,
      points: normalizedPoints,
      thickness: tool.pathThickness,
      color: '#efe29f'
    };

    updateActiveLevel(draft, (level) => {
      level.paths.push(path);
    });

    draft.selection = {
      kind: 'path',
      id: path.id
    };
  });
}

export function addArea(points: Point[], shape: AreaShape = 'freeform'): void {
  if (points.length < 3) {
    return;
  }

  const normalizedPoints = normalizePoints(points);

  commit((draft) => {
    const area: MapArea = {
      id: createId('area'),
      name: `Area ${Date.now().toString().slice(-4)}`,
      shape,
      points: normalizedPoints,
      fill: '#efe29f',
      opacity: 0.72
    };

    updateActiveLevel(draft, (level) => {
      level.areas.push(area);
    });

    draft.selection = {
      kind: 'area',
      id: area.id
    };
  });
}

export function updateMarker(markerId: string, patch: Partial<Marker>): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      const marker = level.markers.find((entry) => entry.id === markerId);

      if (marker) {
        Object.assign(marker, patch);
      }
    });
  });
}

export function moveMarker(markerId: string, position: [number, number]): void {
  updateMarker(markerId, { position });
}

function translatePoints(points: Point[], dx: number, dy: number): Point[] {
  return points.map((point) => ({
    x: point.x + dx,
    y: point.y + dy
  }));
}

export function updatePath(pathId: string, patch: Partial<PathSegment>): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      const path = level.paths.find((entry) => entry.id === pathId);

      if (path) {
        Object.assign(path, patch);
      }
    });
  });
}

export function updateArea(areaId: string, patch: Partial<MapArea>): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      const area = level.areas.find((entry) => entry.id === areaId);

      if (area) {
        Object.assign(area, patch);
      }
    });
  });
}

export function zoomActiveLevel(delta: number): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      level.viewport.zoom = clamp(level.viewport.zoom + delta, 0.55, 2.6);
    });
  });
}

export function setViewport(x: number, y: number, zoom: number): void {
  mapStore.update((levels) =>
    levels.map((level) =>
      level.id === get(activeLevelIdStore)
        ? {
            ...level,
            viewport: {
              x,
              y,
              zoom: clamp(zoom, 0.55, 2.6)
            }
          }
        : level
    )
  );
}

export function centerActiveLevel(): void {
  mapStore.update((levels) =>
    levels.map((level) =>
      level.id === get(activeLevelIdStore)
        ? {
            ...level,
            viewport: { ...DEFAULT_VIEWPORT }
          }
        : level
    )
  );
}

export function moveSelectionBy(dx: number, dy: number): void {
  const selection = get(selectionStore);

  if (!selection.kind || (dx === 0 && dy === 0)) {
    return;
  }

  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      if (selection.kind === 'marker') {
        const marker = level.markers.find((entry) => entry.id === selection.id);

        if (marker) {
          marker.position = [marker.position[0] + dx, marker.position[1] + dy];
        }
      }

      if (selection.kind === 'path') {
        const path = level.paths.find((entry) => entry.id === selection.id);

        if (path) {
          path.points = translatePoints(path.points, dx, dy);
        }
      }

      if (selection.kind === 'area') {
        const area = level.areas.find((entry) => entry.id === selection.id);

        if (area) {
          area.points = translatePoints(area.points, dx, dy);
        }
      }
    });
  });
}

export function deleteSelection(): void {
  const selection = get(selectionStore);

  if (!selection.kind) {
    return;
  }

  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      if (selection.kind === 'marker') {
        level.markers = level.markers.filter((marker) => marker.id !== selection.id);
      }

      if (selection.kind === 'path') {
        level.paths = level.paths.filter((path) => path.id !== selection.id);
      }

      if (selection.kind === 'area') {
        level.areas = level.areas.filter((area) => area.id !== selection.id);
      }
    });

    draft.selection = { kind: null, id: null };
  });
}

export function deleteEntity(kind: 'marker' | 'path' | 'area', id: string): void {
  selectionStore.set({ kind, id });
  deleteSelection();
}

export function undo(): void {
  const history = get(historyStore);
  const previous = history.past.at(-1);

  if (!previous) {
    return;
  }

  const current = snapshot();
  applySnapshot(previous);

  historyStore.set({
    past: history.past.slice(0, -1),
    future: [current, ...history.future]
  });
}

export function redo(): void {
  const history = get(historyStore);
  const next = history.future[0];

  if (!next) {
    return;
  }

  const current = snapshot();
  applySnapshot(next);

  historyStore.set({
    past: [...history.past, current].slice(-MAX_HISTORY),
    future: history.future.slice(1)
  });
}

export function exportPayload(): HistorySnapshot {
  return snapshot();
}
