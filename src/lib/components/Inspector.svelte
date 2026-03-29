<script lang="ts">
  import type { Level, MapArea, Marker, PathSegment, Selection } from '$lib/types';
  import {
    deleteSelection,
    reorderEntity,
    setSelection,
    updateArea,
    updateLevelSize,
    updateLevelName,
    updateMarker,
    updatePath
  } from '$lib/stores/editor';

  let { level, selection, selectedEntity } = $props<{
    level: Level;
    selection: Selection;
    selectedEntity: Marker | PathSegment | MapArea | null;
  }>();

  const selectedMarker = $derived(selection.kind === 'marker' ? (selectedEntity as Marker | null) : null);
  const selectedPath = $derived(selection.kind === 'path' ? (selectedEntity as PathSegment | null) : null);
  const selectedArea = $derived(selection.kind === 'area' ? (selectedEntity as MapArea | null) : null);
</script>

<aside class="panel inspector">
  <section>
    <div class="eyebrow">Inspector</div>
    <label class="field">
      <span>Level Name</span>
      <input
        type="text"
        value={level.name}
        onchange={(event) => updateLevelName((event.currentTarget as HTMLInputElement).value)}
      />
    </label>
    <div class="">
      <label style="margin-bottom: 1rem;" class="field">
        <span>Map Width</span>
        <input
          type="number"
          min="800"
          step="100"
          value={level.size.width}
          onchange={(event) =>
            updateLevelSize(Number((event.currentTarget as HTMLInputElement).value), level.size.height)}
        />
      </label>
      <label class="field">
        <span>Map Height</span>
        <input
          type="number"
          min="600"
          step="100"
          value={level.size.height}
          onchange={(event) =>
            updateLevelSize(level.size.width, Number((event.currentTarget as HTMLInputElement).value))}
        />
      </label>
    </div>
  </section>

  <section>
    <div class="eyebrow">Scene Tree</div>
    <div class="tree-group">
      <strong>Markers</strong>
      {#if level.markers.length}
        {#each level.markers as marker, index}
          <div class="tree-row">
            <button
              class:selected={selection.kind === 'marker' && selection.id === marker.id}
              onclick={() => setSelection({ kind: 'marker', id: marker.id })}
            >
              {marker.title}
            </button>
            <div class="tree-actions">
              <button
                class="sort-button"
                onclick={() => reorderEntity('marker', marker.id, 'up')}
                disabled={index === 0}
                aria-label={`Move ${marker.title} up`}
              >
                ↑
              </button>
              <button
                class="sort-button"
                onclick={() => reorderEntity('marker', marker.id, 'down')}
                disabled={index === level.markers.length - 1}
                aria-label={`Move ${marker.title} down`}
              >
                ↓
              </button>
            </div>
          </div>
        {/each}
      {:else}
        <p class="hint">No markers on this level.</p>
      {/if}
    </div>

    <div class="tree-group">
      <strong>Paths</strong>
      {#if level.paths.length}
        {#each level.paths as path, index}
          <div class="tree-row">
            <button
              class:selected={selection.kind === 'path' && selection.id === path.id}
              onclick={() => setSelection({ kind: 'path', id: path.id })}
            >
              {path.name}
            </button>
            <div class="tree-actions">
              <button
                class="sort-button"
                onclick={() => reorderEntity('path', path.id, 'up')}
                disabled={index === 0}
                aria-label={`Move ${path.name} up`}
              >
                ↑
              </button>
              <button
                class="sort-button"
                onclick={() => reorderEntity('path', path.id, 'down')}
                disabled={index === level.paths.length - 1}
                aria-label={`Move ${path.name} down`}
              >
                ↓
              </button>
            </div>
          </div>
        {/each}
      {:else}
        <p class="hint">No paths on this level.</p>
      {/if}
    </div>

    <div class="tree-group">
      <strong>Areas</strong>
      {#if level.areas.length}
        {#each level.areas as area, index}
          <div class="tree-row">
            <button
              class:selected={selection.kind === 'area' && selection.id === area.id}
              onclick={() => setSelection({ kind: 'area', id: area.id })}
            >
              {area.name}
            </button>
            <div class="tree-actions">
              <button
                class="sort-button"
                onclick={() => reorderEntity('area', area.id, 'up')}
                disabled={index === 0}
                aria-label={`Move ${area.name} up`}
              >
                ↑
              </button>
              <button
                class="sort-button"
                onclick={() => reorderEntity('area', area.id, 'down')}
                disabled={index === level.areas.length - 1}
                aria-label={`Move ${area.name} down`}
              >
                ↓
              </button>
            </div>
          </div>
        {/each}
      {:else}
        <p class="hint">No areas on this level.</p>
      {/if}
    </div>
  </section>

  {#if selectedMarker}
    <section>
      <div class="eyebrow">Marker</div>
      <label class="field">
        <span>Title</span>
        <input
          type="text"
          value={selectedMarker.title}
          oninput={(event) => updateMarker(selectedMarker.id, { title: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
      <label class="field">
        <span>Description</span>
        <textarea
          rows="4"
          oninput={(event) =>
            updateMarker(selectedMarker.id, { description: (event.currentTarget as HTMLTextAreaElement).value })}
        >{selectedMarker.description ?? ''}</textarea>
      </label>
      <label class="field">
        <span>Color</span>
        <input
          type="color"
          value={selectedMarker.color ?? '#d8493d'}
          oninput={(event) => updateMarker(selectedMarker.id, { color: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
    </section>
  {/if}

  {#if selectedPath}
    <section>
      <div class="eyebrow">Path</div>
      <label class="field">
        <span>Name</span>
        <input
          type="text"
          value={selectedPath.name}
          oninput={(event) => updatePath(selectedPath.id, { name: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
      <label class="field">
        <span>Thickness</span>
        <input
          type="range"
          min="10"
          max="56"
          value={selectedPath.thickness}
          oninput={(event) => updatePath(selectedPath.id, { thickness: Number((event.currentTarget as HTMLInputElement).value) })}
        />
      </label>
      <label class="field">
        <span>Color</span>
        <input
          type="color"
          value={selectedPath.color}
          oninput={(event) => updatePath(selectedPath.id, { color: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
    </section>
  {/if}

  {#if selectedArea}
    <section>
      <div class="eyebrow">Area</div>
      <label class="field">
        <span>Name</span>
        <input
          type="text"
          value={selectedArea.name}
          oninput={(event) => updateArea(selectedArea.id, { name: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
      <label class="field">
        <span>Fill</span>
        <input
          type="color"
          value={selectedArea.fill}
          oninput={(event) => updateArea(selectedArea.id, { fill: (event.currentTarget as HTMLInputElement).value })}
        />
      </label>
      <label class="field">
        <span>Opacity</span>
        <input
          type="range"
          min="0.08"
          max="0.8"
          step="0.02"
          value={selectedArea.opacity}
          oninput={(event) =>
            updateArea(selectedArea.id, { opacity: Number((event.currentTarget as HTMLInputElement).value) })}
        />
      </label>
    </section>
  {/if}

  {#if !selectedEntity}
    <section>
      <div class="eyebrow">Level Stats</div>
      <div class="stats">
        <div>{level.paths.length} paths</div>
        <div>{level.areas.length} areas</div>
        <div>{level.markers.length} markers</div>
      </div>
      <p class="hint">Select a marker, path, or area to edit its metadata and styling.</p>
    </section>
  {/if}

  {#if selectedEntity}
    <button class="delete" onclick={deleteSelection}>Delete Selected</button>
  {/if}
</aside>

<style>
  .inspector {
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

  .field {
    display: grid;
    gap: 0.45rem;
    color: #57381f;
    font-size: 0.92rem;
    font-weight: 700;
  }

  input,
  textarea {
    border: 1px solid rgba(109, 76, 44, 0.16);
    border-radius: 14px;
    padding: 0.8rem 0.9rem;
    background: rgba(255, 252, 244, 0.9);
    color: #4a2d17;
    font: inherit;
  }

  input[type='color'] {
    padding: 0.25rem;
    min-height: 2.75rem;
  }

  input[type='range'] {
    padding: 0;
    background: transparent;
    accent-color: #b57e3a;
  }

  textarea {
    resize: vertical;
  }

  .stats {
    display: grid;
    gap: 0.45rem;
    color: #694b2c;
    font-weight: 700;
  }

  .tree-group {
    display: grid;
    gap: 0.45rem;
  }

  .tree-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.45rem;
    align-items: center;
  }

  .tree-group strong {
    color: #694b2c;
    font-size: 0.86rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .tree-group button {
    border: 1px solid rgba(109, 76, 44, 0.12);
    border-radius: 14px;
    padding: 0.72rem 0.8rem;
    background: rgba(255, 249, 236, 0.72);
    color: #4c3118;
    text-align: left;
    font: inherit;
    font-weight: 700;
  }

  .tree-actions {
    display: flex;
    gap: 0.35rem;
  }

  .sort-button {
    min-width: 2.15rem;
    padding: 0.72rem 0.45rem;
    text-align: center;
  }

  .sort-button:disabled {
    opacity: 0.35;
  }

  .tree-group button.selected {
    background: linear-gradient(180deg, #f7e3a8 0%, #ebd18a 100%);
    border-color: rgba(130, 89, 46, 0.3);
  }

  .hint {
    margin: 0;
    color: rgba(87, 56, 31, 0.82);
    line-height: 1.45;
  }

  .delete {
    border: 0;
    border-radius: 16px;
    padding: 0.9rem 1rem;
    background: #8d3f36;
    color: #fff0e9;
    font: inherit;
    font-weight: 700;
  }
</style>
