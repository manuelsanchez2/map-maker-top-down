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

const UPPER_MINES_LEVEL: Level = {
  id: 'level-upper-mines',
  name: 'Upper Mines',
  size: {
    width: 1800,
    height: 900
  },
  viewport: {
    x: -144.88587261879275,
    y: 57.954996187392986,
    zoom: 0.8100000000000002
  },
  paths: [
    {
      id: 'path-132v8otj',
      name: 'Road to battle',
      points: [
        { x: 884.9511108398438, y: 816.021240234375 },
        { x: 884.9610595703125, y: 807.3629760742188 },
        { x: 884.9610595703125, y: 798.4268798828125 },
        { x: 884.9610595703125, y: 790.1454467773438 },
        { x: 884.9610595703125, y: 781.7152099609375 },
        { x: 877.2250366210938, y: 775.3082275390625 },
        { x: 864.262451171875, y: 770.4087524414062 },
        { x: 854.820556640625, y: 769.3673706054688 },
        { x: 843.6629638671875, y: 769.3673706054688 },
        { x: 832.1879272460938, y: 769.2681884765625 },
        { x: 821.6053466796875, y: 769.2681884765625 },
        { x: 810.9735107421875, y: 769.2681884765625 },
        { x: 802.414306640625, y: 769.2681884765625 },
        { x: 791.2366943359375, y: 770.289794921875 },
        { x: 781.5469970703125, y: 772.2634887695312 },
        { x: 772.9183349609375, y: 773.6717529296875 },
        { x: 762.7127685546875, y: 775.0503540039062 },
        { x: 750.2857055664062, y: 776.2901000976562 },
        { x: 741.300048828125, y: 777.1033935546875 },
        { x: 732.3540649414062, y: 777.8968505859375 },
        { x: 721.4840087890625, y: 778.1348266601562 },
        { x: 710.60400390625, y: 778.7200317382812 },
        { x: 698.83154296875, y: 778.72998046875 },
        { x: 688.5068969726562, y: 778.591064453125 },
        { x: 680.8304443359375, y: 773.3841552734375 },
        { x: 676.0301513671875, y: 766.0151977539062 },
        { x: 674.9987182617188, y: 756.5435791015625 },
        { x: 674.9987182617188, y: 746.9231567382812 },
        { x: 679.9379272460938, y: 738.750732421875 },
        { x: 685.6604614257812, y: 731.322265625 },
        { x: 691.2640991210938, y: 724.5185546875 },
        { x: 696.1636352539062, y: 716.614013671875 },
        { x: 702.5507202148438, y: 710.1871948242188 },
        { x: 710.1973876953125, y: 702.8578491210938 },
        { x: 716.6044921875, y: 697.0855712890625 },
        { x: 723.943603515625, y: 692.6622314453125 },
        { x: 731.9276123046875, y: 688.7644653320312 },
        { x: 742.3116455078125, y: 685.2833251953125 },
        { x: 752.6263427734375, y: 682.8533935546875 },
        { x: 761.4531860351562, y: 681.6830444335938 },
        { x: 772.7398071289062, y: 680.9094848632812 },
        { x: 785.0281372070312, y: 680.8896484375 },
        { x: 795.5114135742188, y: 680.8896484375 },
        { x: 807.9782104492188, y: 681.6036987304688 },
        { x: 819.5225830078125, y: 682.7938842773438 },
        { x: 830.5216674804688, y: 683.5872802734375 },
        { x: 839.8941040039062, y: 684.1724243164062 },
        { x: 849.0285034179688, y: 684.4798583984375 },
        { x: 859.531494140625, y: 684.846923828125 },
        { x: 868.308837890625, y: 685.7791748046875 },
        { x: 878.3557739257812, y: 687.167724609375 },
        { x: 886.6173095703125, y: 688.4768676757812 },
        { x: 897.8048706054688, y: 690.8372802734375 },
        { x: 909.4683227539062, y: 692.9002685546875 },
        { x: 919.4556884765625, y: 695.181396484375 },
        { x: 928.3917236328125, y: 697.0757446289062 },
        { x: 938.3194580078125, y: 698.2658081054688 },
        { x: 949.774658203125, y: 699.5750122070312 },
        { x: 959.7918090820312, y: 700.527099609375 },
        { x: 968.241943359375, y: 701.1519165039062 },
        { x: 978.6259765625, y: 701.1717529296875 },
        { x: 987.6611328125, y: 701.1717529296875 },
        { x: 998.88818359375, y: 701.1717529296875 },
        { x: 1007.576416015625, y: 701.1717529296875 },
        { x: 1017.6429443359375, y: 701.1717529296875 },
        { x: 1027.75927734375, y: 699.9717407226562 },
        { x: 1039.095458984375, y: 698.2757568359375 },
        { x: 1048.1207275390625, y: 695.9450073242188 },
        { x: 1056.8585205078125, y: 691.1546630859375 },
        { x: 1063.2852783203125, y: 684.8865966796875 },
        { x: 1069.364990234375, y: 677.7158813476562 },
        { x: 1073.342041015625, y: 670.3865966796875 },
        { x: 1073.6693115234375, y: 660.5975952148438 },
        { x: 1069.5732421875, y: 652.8715209960938 },
        { x: 1065.1795654296875, y: 644.9470825195312 },
        { x: 1062.2239990234375, y: 636.5267944335938 },
        { x: 1060.4190673828125, y: 628.5626831054688 },
        { x: 1054.5673828125, y: 620.172119140625 },
        { x: 1046.0379638671875, y: 614.380126953125 },
        { x: 1037.1715087890625, y: 609.2822875976562 },
        { x: 1028.374267578125, y: 604.1843872070312 },
        { x: 1021.5606689453125, y: 599.850341796875 },
        { x: 1011.6625366210938, y: 594.0086669921875 },
        { x: 1004.7099609375, y: 588.9406127929688 },
        { x: 997.0632934570312, y: 583.5155029296875 },
        { x: 989.0001220703125, y: 577.6837768554688 },
        { x: 982.5435180664062, y: 571.2470703125 },
        { x: 976.0274047851562, y: 566.12939453125 },
        { x: 969.7394409179688, y: 560.5357055664062 },
        { x: 963.600341796875, y: 554.0989379882812 },
        { x: 957.024658203125, y: 549.0706176757812 },
        { x: 949.3084716796875, y: 545.2819213867188 },
        { x: 944.220703125, y: 538.8352661132812 }
      ],
      thickness: 34,
      color: '#efe29f'
    }
  ],
  areas: [
    {
      id: 'area-gx3dkhfs',
      name: 'Battle area',
      shape: 'circle',
      points: [
        { x: 1117.9030518942086, y: 304.4203338623047 },
        { x: 1111.9147792850476, y: 357.5677232396448 },
        { x: 1094.2502384510371, y: 408.05008058943395 },
        { x: 1065.7952032302933, y: 453.33600971818714 },
        { x: 1027.9765279066637, y: 491.15468504181683 },
        { x: 982.6905987779105, y: 519.6097202625607 },
        { x: 932.2082414281214, y: 537.2742610965711 },
        { x: 879.0608520507812, y: 543.2625337057319 },
        { x: 825.9134626734411, y: 537.2742610965711 },
        { x: 775.431105323652, y: 519.6097202625607 },
        { x: 730.1451761948988, y: 491.15468504181683 },
        { x: 692.3265008712692, y: 453.33600971818726 },
        { x: 663.8714656505254, y: 408.05008058943395 },
        { x: 646.2069248165149, y: 357.56772323964475 },
        { x: 640.218652207354, y: 304.4203338623047 },
        { x: 646.2069248165149, y: 251.27294448496468 },
        { x: 663.8714656505252, y: 200.79058713517543 },
        { x: 692.3265008712692, y: 155.50465800642215 },
        { x: 730.1451761948987, y: 117.68598268279257 },
        { x: 775.431105323652, y: 89.23094746204873 },
        { x: 825.9134626734411, y: 71.5664066280383 },
        { x: 879.0608520507812, y: 65.57813401887745 },
        { x: 932.2082414281211, y: 71.56640662803824 },
        { x: 982.6905987779105, y: 89.23094746204868 },
        { x: 1027.9765279066637, y: 117.68598268279251 },
        { x: 1065.7952032302933, y: 155.50465800642215 },
        { x: 1094.2502384510371, y: 200.79058713517554 },
        { x: 1111.9147792850476, y: 251.2729444849645 }
      ],
      fill: '#efe29f',
      opacity: 0.72
    }
  ],
  markers: [
    {
      id: 'marker-b86duhxa',
      type: 'danger',
      position: [876.4571533203125, 199.87847900390625],
      color: '#d8493d',
      title: 'Danger Marker',
      description: 'There is this battle with the final boss.'
    },
    {
      id: 'marker-tlaqajyk',
      type: 'treasure',
      position: [824.0604248046875, 120.96166229248047],
      color: '#d8493d',
      title: 'Treasure Marker',
      description: 'You will get a new sword after.'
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

export const mapStore = writable<Level[]>([UPPER_MINES_LEVEL, LEVEL_TWO, LEVEL_THREE]);
export const activeLevelIdStore = writable<string>(UPPER_MINES_LEVEL.id);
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

export function reorderEntity(
  kind: 'marker' | 'path' | 'area',
  id: string,
  direction: 'up' | 'down'
): void {
  commit((draft) => {
    updateActiveLevel(draft, (level) => {
      const reorderCollection = <T extends { id: string }>(collection: T[]): void => {
        const currentIndex = collection.findIndex((entry) => entry.id === id);

        if (currentIndex === -1) {
          return;
        }

        const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (targetIndex < 0 || targetIndex >= collection.length) {
          return;
        }

        const [item] = collection.splice(currentIndex, 1);
        collection.splice(targetIndex, 0, item);
      };

      if (kind === 'marker') {
        reorderCollection(level.markers);
        return;
      }

      if (kind === 'path') {
        reorderCollection(level.paths);
        return;
      }

      reorderCollection(level.areas);
    });
  });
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
