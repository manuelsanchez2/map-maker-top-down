<script lang="ts">
  import type { Level, MapArea, Marker, PathSegment, Selection } from '$lib/types';
  import {
    deleteSelection,
    updateArea,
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
