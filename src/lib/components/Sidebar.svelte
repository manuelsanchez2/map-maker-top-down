<script lang="ts">
  import type { AreaShape, Level, MarkerType, PathMode, ToolState } from '$lib/types';
  import {
    addLevel,
    setAreaShape,
    setActiveMarkerType,
    setActiveTool,
    setPathMode,
    setPathThickness,
    setSwatchColor,
    toggleGrid
  } from '$lib/stores/editor';

  const markerOptions: Array<{ type: MarkerType; label: string }> = [
    { type: 'pin', label: 'Pin' },
    { type: 'house', label: 'House' },
    { type: 'exit', label: 'Exit' },
    { type: 'poi', label: 'Point' },
    { type: 'quest', label: 'Quest' },
    { type: 'cave', label: 'Cave' },
    { type: 'stairs', label: 'Stairs' },
    { type: 'treasure', label: 'Treasure' },
    { type: 'npc', label: 'NPC' },
    { type: 'shop', label: 'Shop' },
    { type: 'danger', label: 'Danger' }
  ];

  const areaShapes: Array<{ shape: AreaShape; label: string }> = [
    { shape: 'freeform', label: 'Freeform' },
    { shape: 'rectangle', label: 'Rectangle' },
    { shape: 'circle', label: 'Circle' }
  ];

  const pathModes: Array<{ mode: PathMode; label: string }> = [
    { mode: 'points', label: 'Points' },
    { mode: 'brush', label: 'Brush' }
  ];

  let { toolState, levels, activeLevelId } = $props<{
    toolState: ToolState;
    levels: Level[];
    activeLevelId: string;
  }>();

  const levelCount = $derived(levels.length);
</script>

<aside class="panel sidebar">
  <section>
    <div class="eyebrow">Tools</div>
    <div class="tool-grid">
      <button class:active={toolState.activeTool === 'select'} onclick={() => setActiveTool('select')}>
        Select
      </button>
      <button class:active={toolState.activeTool === 'move'} onclick={() => setActiveTool('move')}>
        Move
      </button>
      <button class:active={toolState.activeTool === 'path'} onclick={() => setActiveTool('path')}>
        Path
      </button>
      <button class:active={toolState.activeTool === 'area'} onclick={() => setActiveTool('area')}>
        Area
      </button>
      <button class:active={toolState.activeTool === 'marker'} onclick={() => setActiveTool('marker')}>
        Marker
      </button>
      <button class:active={toolState.activeTool === 'delete'} onclick={() => setActiveTool('delete')}>
        Delete
      </button>
    </div>
  </section>

  {#if toolState.activeTool === 'path'}
    <section>
      <div class="eyebrow">Path Mode</div>
      <div class="marker-grid">
        {#each pathModes as pathMode}
          <button
            class:selected={toolState.pathMode === pathMode.mode}
            onclick={() => setPathMode(pathMode.mode)}
          >
            {pathMode.label}
          </button>
        {/each}
      </div>
    </section>
  {/if}

  <section>
    <div class="eyebrow">Marker Library</div>
    <div class="marker-grid">
      {#each markerOptions as marker}
        <button
          class:selected={toolState.activeMarkerType === marker.type}
          onclick={() => setActiveMarkerType(marker.type)}
        >
          {marker.label}
        </button>
      {/each}
    </div>
  </section>

  {#if toolState.activeTool === 'area'}
    <section>
      <div class="eyebrow">Area Shape</div>
      <div class="marker-grid">
        {#each areaShapes as areaShape}
          <button
            class:selected={toolState.areaShape === areaShape.shape}
            onclick={() => setAreaShape(areaShape.shape)}
          >
            {areaShape.label}
          </button>
        {/each}
      </div>
    </section>
  {/if}

  <section>
    <div class="eyebrow">Brush</div>
    <label class="field">
      <span>Color</span>
      <input type="color" value={toolState.swatchColor} oninput={(event) => setSwatchColor((event.currentTarget as HTMLInputElement).value)} />
    </label>

    <label class="field">
      <span>Path Thickness</span>
      <input
        type="range"
        min="12"
        max="48"
        step="1"
        value={toolState.pathThickness}
        oninput={(event) => setPathThickness(Number((event.currentTarget as HTMLInputElement).value))}
      />
      <small>{toolState.pathThickness}px</small>
    </label>

    <button class="wide ghost" onclick={toggleGrid}>
      {toolState.showGrid ? 'Hide Grid' : 'Show Grid'}
    </button>
  </section>

  <section>
    <div class="eyebrow">Levels</div>
    <div class="level-summary">
      <span>{levelCount} layers</span>
      <span>Current: {levels.find((level: Level) => level.id === activeLevelId)?.name}</span>
    </div>
    <button class="wide" onclick={addLevel}>Add Level</button>
  </section>

  <section class="reference-card">
    <div class="eyebrow">Style Note</div>
    <p>
      Keep corridors broad and pale, use soft voids for surrounding rock, and let markers carry the
      strongest accents. The seeded sample levels mirror the tone of the provided art reference.
    </p>
  </section>
</aside>

<style>
  .sidebar {
    display: grid;
    gap: 1rem;
  }

  section {
    display: grid;
    gap: 0.7rem;
  }

  .eyebrow {
    color: rgba(77, 49, 25, 0.72);
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .tool-grid,
  .marker-grid {
    display: grid;
    gap: 0.55rem;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .marker-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  button {
    border: 1px solid rgba(109, 76, 44, 0.12);
    border-radius: 16px;
    padding: 0.78rem 0.85rem;
    background: rgba(255, 249, 236, 0.72);
    color: #4c3118;
    font: inherit;
    font-weight: 700;
    transition: transform 120ms ease, background 120ms ease, border-color 120ms ease;
  }

  button:hover {
    transform: translateY(-1px);
    background: rgba(255, 250, 240, 0.96);
  }

  button.active,
  button.selected {
    background: linear-gradient(180deg, #f7e3a8 0%, #ebd18a 100%);
    border-color: rgba(130, 89, 46, 0.3);
    box-shadow: 0 10px 25px rgba(93, 64, 29, 0.15);
  }

  .wide {
    width: 100%;
  }

  .ghost {
    background: rgba(113, 80, 47, 0.08);
  }

  .field {
    display: grid;
    gap: 0.45rem;
    color: #57381f;
    font-size: 0.92rem;
    font-weight: 700;
  }

  .field input[type='color'] {
    inline-size: 100%;
    block-size: 2.75rem;
    border: 0;
    border-radius: 14px;
    background: transparent;
  }

  .field input[type='range'] {
    accent-color: #b57e3a;
  }

  .field small {
    color: rgba(87, 56, 31, 0.72);
  }

  .level-summary {
    display: grid;
    gap: 0.2rem;
    color: #6b4e2d;
    font-size: 0.92rem;
  }

  .reference-card {
    padding-top: 0.25rem;
  }

  .reference-card p {
    margin: 0;
    color: #694b2c;
    line-height: 1.5;
  }
</style>
