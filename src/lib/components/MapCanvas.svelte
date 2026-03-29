<script lang="ts">
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import Marker from '$lib/components/Marker.svelte';
  import PathEditor from '$lib/components/PathEditor.svelte';
  import {
    addArea,
    addMarker,
    addPath,
    clearSelection,
    deleteEntity,
    moveSelectionBy,
    selectionStore,
    setSelection,
    setViewport,
    updateArea,
    updatePath
  } from '$lib/stores/editor';
  import type {
    AreaShape,
    Level,
    MapArea,
    Marker as MarkerModel,
    PathMode,
    PathSegment,
    Point,
    Selection,
    ToolState
  } from '$lib/types';
  import {
    buildCirclePoints,
    buildRectanglePoints,
    clamp,
    distance,
    getPolygonPath,
    getSmoothPath,
    rgba
  } from '$lib/utils';

  let {
    level,
    toolState,
    selection,
    onSvgReady
  } = $props<{
    level: Level;
    toolState: ToolState;
    selection: Selection;
    onSvgReady?: (svg: SVGSVGElement | null) => void;
  }>();

  let svgElement = $state<SVGSVGElement | null>(null);
  let draftPath = $state<Point[]>([]);
  let draftArea = $state<Point[]>([]);
  let previewPoint = $state<Point | null>(null);
  let hoveredMarker = $state<MarkerModel | null>(null);
  let panState = $state<{ x: number; y: number; startViewportX: number; startViewportY: number } | null>(null);
  let selectionDragState = $state<{ kind: 'marker' | 'path' | 'area'; id: string; lastPoint: Point } | null>(null);
  let brushDrawing = $state(false);

  $effect(() => {
    onSvgReady?.(svgElement);
  });

  $effect(() => {
    level.id;
    toolState.activeTool;
    toolState.areaShape;
    toolState.pathMode;
    draftPath = [];
    draftArea = [];
    previewPoint = null;
    brushDrawing = false;
  });

  function buildAreaPoints(start: Point, end: Point, shape: AreaShape): Point[] {
    if (shape === 'rectangle') {
      return buildRectanglePoints(start, end);
    }

    if (shape === 'circle') {
      return buildCirclePoints(start, end);
    }

    return [start, end];
  }

  function toWorldPoint(event: MouseEvent | PointerEvent): Point {
    if (!svgElement) {
      return { x: 0, y: 0 };
    }

    const point = svgElement.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const transform = svgElement.getScreenCTM();

    if (!transform) {
      return { x: 0, y: 0 };
    }

    const inverted = transform.inverse();
    const worldPoint = point.matrixTransform(inverted);

    return {
      x: worldPoint.x,
      y: worldPoint.y
    };
  }

  function beginPan(event: PointerEvent): void {
    if (!svgElement) {
      return;
    }

    svgElement.setPointerCapture(event.pointerId);
    panState = {
      x: event.clientX,
      y: event.clientY,
      startViewportX: level.viewport.x,
      startViewportY: level.viewport.y
    };
  }

  function handleCanvasPointerDown(event: PointerEvent): void {
    const worldPoint = toWorldPoint(event);
    hoveredMarker = null;

    if (toolState.activeTool === 'path') {
      if (toolState.pathMode === 'brush') {
        brushDrawing = true;
        draftPath = [worldPoint];
        previewPoint = null;
        svgElement?.setPointerCapture(event.pointerId);
        return;
      }

      const nextDraftPath = [...draftPath, worldPoint];

      if (event.detail >= 2) {
        addPath(nextDraftPath);
        draftPath = [];
        previewPoint = null;
        return;
      }

      draftPath = nextDraftPath;
      return;
    }

    if (toolState.activeTool === 'area') {
      if (toolState.areaShape !== 'freeform') {
        if (draftArea.length === 0) {
          draftArea = [worldPoint];
          return;
        }

        addArea(buildAreaPoints(draftArea[0], worldPoint, toolState.areaShape), toolState.areaShape);
        draftArea = [];
        previewPoint = null;
        return;
      }

      const nextDraftArea = [...draftArea, worldPoint];

      if (event.detail >= 2) {
        addArea(nextDraftArea, 'freeform');
        draftArea = [];
        previewPoint = null;
        return;
      }

      draftArea = nextDraftArea;
      return;
    }

    if (toolState.activeTool === 'marker') {
      addMarker([worldPoint.x, worldPoint.y]);
      return;
    }

    if (toolState.activeTool === 'move') {
      beginPan(event);
      return;
    }

    clearSelection();
  }

  function handlePointerMove(event: PointerEvent): void {
    const worldPoint = toWorldPoint(event);
    previewPoint = worldPoint;

    if (brushDrawing) {
      const lastPoint = draftPath.at(-1);

      if (!lastPoint || distance(lastPoint, worldPoint) >= 8) {
        draftPath = [...draftPath, worldPoint];
      }
    }

    if (panState) {
      const nextX = panState.startViewportX - (event.clientX - panState.x) / level.viewport.zoom;
      const nextY = panState.startViewportY - (event.clientY - panState.y) / level.viewport.zoom;
      setViewport(nextX, nextY, level.viewport.zoom);
    }

    if (selectionDragState) {
      moveSelectionBy(worldPoint.x - selectionDragState.lastPoint.x, worldPoint.y - selectionDragState.lastPoint.y);
      selectionDragState = {
        ...selectionDragState,
        lastPoint: worldPoint
      };
    }
  }

  function handlePointerUp(event: PointerEvent): void {
    if (svgElement && svgElement.hasPointerCapture(event.pointerId)) {
      svgElement.releasePointerCapture(event.pointerId);
    }

    if (brushDrawing) {
      addPath(draftPath);
      draftPath = [];
      previewPoint = null;
      brushDrawing = false;
    }

    panState = null;
    selectionDragState = null;
  }

  function completeDraft(): void {
    if (toolState.activeTool === 'path') {
      addPath(draftPath);
      draftPath = [];
      return;
    }

    if (toolState.activeTool === 'area') {
      if (toolState.areaShape === 'freeform') {
        addArea(draftArea, 'freeform');
      } else if (draftArea.length === 1 && previewPoint) {
        addArea(buildAreaPoints(draftArea[0], previewPoint, toolState.areaShape), toolState.areaShape);
      }

      draftArea = [];
      previewPoint = null;
    }
  }

  function clearDraft(): void {
    draftPath = [];
    draftArea = [];
    brushDrawing = false;
  }

  function selectMarker(event: PointerEvent, marker: MarkerModel): void {
    event.stopPropagation();

    if (toolState.activeTool === 'delete') {
      deleteEntity('marker', marker.id);
      return;
    }

    setSelection({ kind: 'marker', id: marker.id });

    if (toolState.activeTool === 'select' || toolState.activeTool === 'move') {
      const worldPoint = toWorldPoint(event);
      selectionDragState = {
        kind: 'marker',
        id: marker.id,
        lastPoint: worldPoint
      };
      svgElement?.setPointerCapture(event.pointerId);
    }
  }

  function selectPath(event: Event, path: PathSegment): void {
    event.stopPropagation();

    if (toolState.activeTool === 'delete') {
      deleteEntity('path', path.id);
      return;
    }

    setSelection({ kind: 'path', id: path.id });
  }

  function selectArea(event: Event, area: MapArea): void {
    event.stopPropagation();

    if (toolState.activeTool === 'delete') {
      deleteEntity('area', area.id);
      return;
    }

    setSelection({ kind: 'area', id: area.id });
  }

  function beginEntityDrag(
    event: PointerEvent,
    kind: 'path' | 'area',
    id: string
  ): void {
    if (toolState.activeTool !== 'select' && toolState.activeTool !== 'move') {
      return;
    }

    svgElement?.setPointerCapture(event.pointerId);
    selectionDragState = {
      kind,
      id,
      lastPoint: toWorldPoint(event)
    };
  }

  function handleMarkerEnter(_event: MouseEvent, marker: MarkerModel): void {
    hoveredMarker = marker;
  }

  function handleMarkerLeave(): void {
    hoveredMarker = null;
  }

  function handleEntityKeydown(
    event: KeyboardEvent,
    callback: (event: Event) => void
  ): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    callback(event);
  }

  function handleMarkerKeydown(event: KeyboardEvent, marker: MarkerModel): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();

    if (toolState.activeTool === 'delete') {
      deleteEntity('marker', marker.id);
      return;
    }

    setSelection({ kind: 'marker', id: marker.id });
  }

  function handleWheel(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.08 : 0.08;
    const nextZoom = clamp(level.viewport.zoom + delta, 0.55, 2.6);
    setViewport(level.viewport.x, level.viewport.y, nextZoom);
  }

  function nudgeSelectedPath(direction: 'expand' | 'contract'): void {
    const selection = get(selectionStore);

    if (selection.kind !== 'path') {
      return;
    }

    const path = level.paths.find((entry: PathSegment) => entry.id === selection.id);

    if (!path) {
      return;
    }

    updatePath(selection.id, {
      thickness: clamp(path.thickness + (direction === 'expand' ? 2 : -2), 10, 56)
    });
  }

  function softenSelectedArea(nextOpacity: number): void {
    const selection = get(selectionStore);

    if (selection.kind !== 'area') {
      return;
    }

    updateArea(selection.id, {
      opacity: clamp(nextOpacity, 0.08, 0.8)
    });
  }

  const currentViewBox = $derived(
    `${level.viewport.x} ${level.viewport.y} ${level.size.width / level.viewport.zoom} ${level.size.height / level.viewport.zoom}`
  );

  function hasDraft(): boolean {
    return (toolState.activeTool === 'path' && draftPath.length > 0) || (toolState.activeTool === 'area' && draftArea.length > 0);
  }

  function getAreaPath(area: MapArea): string {
    return area.shape === 'freeform'
      ? getSmoothPath(area.points, true)
      : getPolygonPath(area.points, true);
  }

  function handleWindowKeydown(event: KeyboardEvent): void {
    if (!hasDraft()) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      completeDraft();
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      clearDraft();
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleWindowKeydown);

    return () => {
      window.removeEventListener('keydown', handleWindowKeydown);
    };
  });
</script>

<div class="canvas-shell">
  <svg
    bind:this={svgElement}
    class="map-canvas"
    viewBox={currentViewBox}
    onpointerdown={handleCanvasPointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointerleave={() => {
      panState = null;
      hoveredMarker = null;
      selectionDragState = null;
      brushDrawing = false;
    }}
    onwheel={handleWheel}
    role="img"
    aria-label={`Map editor canvas for ${level.name}`}
  >
    <defs>
      <filter id="rockBlur" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
      <filter id="pathGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#92784f" flood-opacity="0.35" />
      </filter>
    </defs>

    <rect class="background" x="0" y="0" width={level.size.width} height={level.size.height} rx="42" />
    <rect class="paper" x="32" y="32" width={level.size.width - 64} height={level.size.height - 64} rx="38" />

    {#each level.areas as area}
      <path
        class="area-shadow"
        d={getAreaPath(area)}
        fill={rgba(area.fill, Math.max(area.opacity - 0.2, 0.16))}
        stroke={rgba('#7f6947', 0.24)}
        stroke-width="14"
      />
      <path
        class="area"
        d={getAreaPath(area)}
        fill={rgba(area.fill, area.opacity)}
        stroke={rgba(area.fill, Math.min(area.opacity + 0.2, 1))}
        role="button"
        tabindex="0"
        aria-label={`Select area ${area.name}`}
        onclick={(event) => selectArea(event, area)}
        onpointerdown={(event) => {
          selectArea(event, area);
          beginEntityDrag(event, 'area', area.id);
        }}
        onkeydown={(event) => handleEntityKeydown(event, (nextEvent) => selectArea(nextEvent, area))}
      />
      {#if selection.kind === 'area' && selection.id === area.id}
        <path
          class="selection-outline"
          d={getAreaPath(area)}
          fill="none"
          stroke="#fff5be"
          stroke-width="6"
          pointer-events="none"
        />
      {/if}
    {/each}

    {#if toolState.showGrid}
      {#each Array.from({ length: Math.max(1, Math.floor((level.size.height - 160) / 60) + 1) }) as _, row}
        <line class="grid-line" x1="80" y1={80 + row * 60} x2={level.size.width - 80} y2={80 + row * 60} />
      {/each}
      {#each Array.from({ length: Math.max(1, Math.floor((level.size.width - 160) / 60) + 1) }) as _, column}
        <line class="grid-line" x1={80 + column * 60} y1="80" x2={80 + column * 60} y2={level.size.height - 80} />
      {/each}
    {/if}

    {#each level.paths as path}
      <path
        d={getSmoothPath(path.points)}
        class="path-shadow"
        stroke={rgba('#7f6947', 0.28)}
        stroke-width={path.thickness + 9}
      />
      <path
        d={getSmoothPath(path.points)}
        class="path"
        stroke={path.color}
        stroke-width={path.thickness}
        role="button"
        tabindex="0"
        aria-label={`Select path ${path.name}`}
        onclick={(event) => selectPath(event, path)}
        onpointerdown={(event) => {
          selectPath(event, path);
          beginEntityDrag(event, 'path', path.id);
        }}
        onkeydown={(event) => handleEntityKeydown(event, (nextEvent) => selectPath(nextEvent, path))}
      />
      {#if selection.kind === 'path' && selection.id === path.id}
        <path
          d={getSmoothPath(path.points)}
          class="selection-path"
          stroke="#fff5be"
          stroke-width={path.thickness + 10}
          pointer-events="none"
        />
      {/if}
    {/each}

    <PathEditor
      activeTool={toolState.activeTool}
      areaShape={toolState.areaShape}
      pathMode={toolState.pathMode}
      {draftPath}
      {draftArea}
      {previewPoint}
    />

    {#each level.markers as marker}
      <g
        role="button"
        tabindex="0"
        aria-label={`Select marker ${marker.title}`}
        onpointerdown={(event) => selectMarker(event, marker)}
        onmouseenter={(event) => handleMarkerEnter(event, marker)}
        onmousemove={(event) => handleMarkerEnter(event, marker)}
        onmouseleave={handleMarkerLeave}
        onkeydown={(event) => handleMarkerKeydown(event, marker)}
      >
        <Marker marker={marker} selected={selection.kind === 'marker' && selection.id === marker.id} />
      </g>
    {/each}
  </svg>

  <div class="canvas-hud">
    <span>{Math.round(level.viewport.zoom * 100)}%</span>
    <span>{level.paths.length} paths</span>
    <span>{level.markers.length} markers</span>
  </div>

  <div class="canvas-actions">
    <button type="button" onclick={() => nudgeSelectedPath('contract')}>Thinner</button>
    <button type="button" onclick={() => nudgeSelectedPath('expand')}>Thicker</button>
    <button type="button" onclick={() => softenSelectedArea(0.18)}>Soft Fill</button>
    <button type="button" onclick={() => softenSelectedArea(0.34)}>Dense Fill</button>
  </div>

  {#if hasDraft()}
    <div class="draft-card">
      <strong>{toolState.activeTool === 'path' ? 'Path Tool' : 'Area Tool'}</strong>
      <span>
        {toolState.activeTool === 'path'
          ? toolState.pathMode === 'brush'
            ? 'Hold the mouse and paint the path. Releasing the mouse commits it.'
            : 'Click to add points. Double-click or press Enter to finish.'
          : toolState.areaShape === 'freeform'
            ? 'Click to outline the zone. Double-click or press Enter to finish.'
            : toolState.areaShape === 'rectangle'
              ? 'Click once for the first corner, then click again for the opposite corner.'
              : 'Click once for the center, then click again to set the circle radius.'}
      </span>
      <div class="draft-actions">
        <button type="button" onclick={completeDraft}>Complete</button>
        <button type="button" class="ghost" onclick={clearDraft}>Clear</button>
      </div>
    </div>
  {/if}

  {#if hoveredMarker}
    <div class="tooltip">
      <strong>{hoveredMarker.title}</strong>
      <span>{hoveredMarker.description ?? 'No notes yet.'}</span>
    </div>
  {/if}
</div>

<style>
  .canvas-shell {
    position: relative;
    min-height: 620px;
    border-radius: 28px;
    overflow: hidden;
    background:
      radial-gradient(circle at top, rgba(252, 239, 208, 0.64) 0%, rgba(252, 239, 208, 0) 24%),
      linear-gradient(180deg, rgba(155, 129, 94, 0.42) 0%, rgba(129, 103, 74, 0.3) 100%);
    box-shadow: inset 0 0 0 1px rgba(121, 87, 50, 0.1), 0 24px 60px rgba(74, 51, 28, 0.14);
  }

  .map-canvas {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    min-height: 620px;
    cursor: crosshair;
  }

  .background {
    fill: #a89267;
  }

  .paper {
    fill: rgba(203, 182, 138, 0.14);
    stroke: rgba(238, 218, 177, 0.08);
    stroke-width: 2;
  }

  .grid-line {
    stroke: rgba(254, 241, 210, 0.08);
    stroke-width: 1;
  }

  .area {
    stroke-width: 8;
    stroke-linejoin: round;
    filter: url(#pathGlow);
    cursor: pointer;
  }

  .area-shadow {
    filter: url(#rockBlur);
    stroke-linejoin: round;
    pointer-events: none;
  }

  .selection-outline {
    stroke-linejoin: round;
    opacity: 0.95;
    filter: drop-shadow(0 0 12px rgba(255, 245, 190, 0.48));
  }

  .path-shadow {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    pointer-events: none;
  }

  .path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    cursor: pointer;
    filter: url(#pathGlow);
  }

  .selection-path {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.9;
    filter: drop-shadow(0 0 10px rgba(255, 245, 190, 0.45));
  }

  .canvas-hud,
  .canvas-actions {
    position: absolute;
    display: flex;
    gap: 0.55rem;
    padding: 0.7rem;
    border-radius: 999px;
    background: rgba(39, 26, 16, 0.72);
    color: #fff4dc;
    box-shadow: 0 16px 32px rgba(19, 11, 7, 0.2);
    backdrop-filter: blur(18px);
  }

  .canvas-hud {
    right: 1rem;
    bottom: 1rem;
  }

  .canvas-actions {
    left: 1rem;
    bottom: 1rem;
  }

  .draft-card {
    position: absolute;
    left: 1rem;
    top: 1rem;
    z-index: 2;
    max-width: 320px;
    display: grid;
    gap: 0.65rem;
    padding: 0.9rem 1rem;
    border-radius: 18px;
    background: rgba(39, 26, 16, 0.8);
    color: #fff3da;
    box-shadow: 0 16px 32px rgba(20, 11, 6, 0.24);
    backdrop-filter: blur(14px);
  }

  .draft-card strong {
    font-size: 0.94rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .draft-card span {
    color: rgba(255, 243, 218, 0.84);
    line-height: 1.4;
  }

  .draft-actions {
    display: flex;
    gap: 0.55rem;
  }

  .canvas-actions button {
    border: 0;
    border-radius: 999px;
    padding: 0.55rem 0.85rem;
    background: rgba(255, 246, 220, 0.14);
    color: #fff4dc;
    font: inherit;
    font-weight: 700;
  }

  .draft-actions button {
    border: 0;
    border-radius: 999px;
    padding: 0.6rem 0.9rem;
    background: #e8d590;
    color: #3f2a17;
    font: inherit;
    font-weight: 700;
  }

  .draft-actions .ghost {
    background: rgba(255, 243, 218, 0.14);
    color: #fff3da;
  }

  .tooltip {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 3;
    max-width: 240px;
    display: grid;
    gap: 0.2rem;
    padding: 0.75rem 0.85rem;
    border-radius: 14px;
    background: rgba(41, 27, 17, 0.9);
    color: #fff4df;
    font: 500 0.9rem/1.4 'Avenir Next', 'Trebuchet MS', sans-serif;
    pointer-events: none;
    box-shadow: 0 18px 40px rgba(17, 10, 5, 0.28);
  }

  .tooltip strong {
    font-size: 0.92rem;
  }

  .tooltip span {
    color: rgba(255, 244, 223, 0.82);
  }
</style>
