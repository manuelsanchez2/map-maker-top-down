<script lang="ts">
  import { getSmoothPath } from '$lib/utils';
  import { buildCirclePoints, buildRectanglePoints, getPolygonPath } from '$lib/utils';
  import type { AreaShape, PathMode, Point, Tool } from '$lib/types';

  let {
    activeTool,
    areaShape,
    pathMode,
    draftPath,
    draftArea,
    previewPoint
  } = $props<{
    activeTool: Tool;
    areaShape: AreaShape;
    pathMode: PathMode;
    draftPath: Point[];
    draftArea: Point[];
    previewPoint: Point | null;
  }>();

  const pathPreviewPoints = $derived(
    activeTool === 'path' && previewPoint ? [...draftPath, previewPoint] : draftPath
  );
  const areaPreviewPoints = $derived.by(() => {
    if (activeTool !== 'area') {
      return draftArea;
    }

    if (areaShape === 'freeform') {
      return previewPoint ? [...draftArea, previewPoint] : draftArea;
    }

    if (draftArea.length === 1 && previewPoint) {
      return areaShape === 'rectangle'
        ? buildRectanglePoints(draftArea[0], previewPoint)
        : buildCirclePoints(draftArea[0], previewPoint);
    }

    return draftArea;
  });

  const areaPreviewPath = $derived(
    areaShape === 'freeform'
      ? getSmoothPath(areaPreviewPoints, areaPreviewPoints.length > 2)
      : getPolygonPath(areaPreviewPoints, areaPreviewPoints.length > 2)
  );
</script>

{#if activeTool === 'path' && pathPreviewPoints.length}
  <g class="draft-layer">
    <path class:brush={pathMode === 'brush'} class="draft-outline" d={getSmoothPath(pathPreviewPoints)} />
    {#each draftPath as point}
      <circle cx={point.x} cy={point.y} r="7" class="draft-node" />
    {/each}
  </g>
{/if}

{#if activeTool === 'area' && areaPreviewPoints.length}
  <g class="draft-layer">
    <path class="draft-area-outline" d={areaPreviewPath} />
    <path class="draft-area" d={areaPreviewPath} />
    {#each draftArea as point}
      <circle cx={point.x} cy={point.y} r="7" class="draft-node area-node" />
    {/each}
  </g>
{/if}

<style>
  .draft-layer {
    pointer-events: none;
  }

  .draft-outline {
    fill: none;
    stroke: rgba(255, 237, 178, 0.92);
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 18;
    filter: drop-shadow(0 0 16px rgba(255, 228, 165, 0.2));
    stroke-dasharray: 18 10;
  }

  .draft-outline.brush {
    stroke-dasharray: none;
    stroke-width: 20;
  }

  .draft-area {
    fill: rgba(239, 226, 159, 0.48);
    stroke: rgba(251, 239, 184, 0.9);
    stroke-width: 8;
    stroke-linejoin: round;
    stroke-dasharray: 14 10;
  }

  .draft-area-outline {
    fill: none;
    stroke: rgba(127, 105, 71, 0.24);
    stroke-width: 16;
    stroke-linejoin: round;
  }

  .draft-node {
    fill: #f6e3a2;
    stroke: #7f6230;
    stroke-width: 2;
  }

  .area-node {
    fill: #c7b58a;
  }
</style>
