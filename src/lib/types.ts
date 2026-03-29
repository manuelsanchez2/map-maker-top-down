export type Point = {
  x: number;
  y: number;
};

export type MarkerType =
  | 'pin'
  | 'house'
  | 'exit'
  | 'poi'
  | 'quest'
  | 'cave'
  | 'stairs'
  | 'treasure'
  | 'npc'
  | 'shop'
  | 'danger';

export type AreaShape = 'freeform' | 'rectangle' | 'circle';
export type PathMode = 'points' | 'brush';

export type Tool = 'select' | 'move' | 'path' | 'area' | 'marker' | 'delete';

export type Marker = {
  id: string;
  type: MarkerType;
  position: [number, number];
  color?: string;
  title: string;
  description?: string;
};

export type PathSegment = {
  id: string;
  name: string;
  points: Point[];
  thickness: number;
  color: string;
};

export type MapArea = {
  id: string;
  name: string;
  shape: AreaShape;
  points: Point[];
  fill: string;
  opacity: number;
};

export type Viewport = {
  x: number;
  y: number;
  zoom: number;
};

export type MapSize = {
  width: number;
  height: number;
};

export type Level = {
  id: string;
  name: string;
  size: MapSize;
  paths: PathSegment[];
  areas: MapArea[];
  markers: Marker[];
  viewport: Viewport;
};

export type Selection =
  | { kind: null; id: null }
  | { kind: 'marker' | 'path' | 'area'; id: string };

export type ToolState = {
  activeTool: Tool;
  activeMarkerType: MarkerType;
  areaShape: AreaShape;
  pathMode: PathMode;
  swatchColor: string;
  pathThickness: number;
  showGrid: boolean;
};

export type HistorySnapshot = {
  levels: Level[];
  activeLevelId: string;
  selection: Selection;
};

export type HistoryState = {
  past: HistorySnapshot[];
  future: HistorySnapshot[];
};
