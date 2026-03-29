<script lang="ts">
  import { onMount } from 'svelte';
  import Inspector from '$lib/components/Inspector.svelte';
  import MapCanvas from '$lib/components/MapCanvas.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import {
    activateLevel,
    activeLevelIdStore,
    activeLevelStore,
    centerActiveLevel,
    deleteSelection,
    exportPayload,
    historyStore,
    mapStore,
    moveSelectionBy,
    redo,
    selectionStore,
    selectedEntityStore,
    setActiveTool,
    toolStore,
    undo,
    zoomActiveLevel
  } from '$lib/stores/editor';
  import { downloadTextFile, exportSvgAsPng } from '$lib/utils';

  let svgElement = $state<SVGSVGElement | null>(null);

  function handleSvgReady(svg: SVGSVGElement | null): void {
    svgElement = svg;
  }

  async function exportJson(): Promise<void> {
    downloadTextFile('map-levels.json', JSON.stringify(exportPayload(), null, 2));
  }

  async function exportPng(): Promise<void> {
    if (!svgElement) {
      return;
    }

    await exportSvgAsPng(svgElement, `${$activeLevelStore.name.toLowerCase().replace(/\s+/g, '-')}.png`);
  }

  function handleKeydown(event: KeyboardEvent): void {
    const target = event.target;
    const isEditable =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      (target instanceof HTMLElement && target.isContentEditable);

    if (isEditable) {
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) {
      event.preventDefault();
      undo();
      return;
    }

    if (
      ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') ||
      ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'z')
    ) {
      event.preventDefault();
      redo();
      return;
    }

    if (event.key === 'Escape') {
      setActiveTool('select');
      return;
    }

    if ((event.metaKey || event.shiftKey) && (event.key === 'Backspace' || event.key === 'Delete')) {
      event.preventDefault();
      deleteSelection();
      return;
    }

    const step = event.shiftKey ? 24 : 8;

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelectionBy(0, -step);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelectionBy(0, step);
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveSelectionBy(-step, 0);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveSelectionBy(step, 0);
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown);

    return () => {
      window.removeEventListener('keydown', handleKeydown);
    };
  });
</script>

<svelte:head>
  <title>Stylized Map Creator</title>
  <meta
    name="description"
    content="A parchment-style Svelte 5 map maker for quest maps, dungeons, cave systems, and multi-level layouts."
  />
</svelte:head>

<div class="app-shell">
  <header class="topbar">
    <div>
      <p class="eyebrow">Stylized Map Creator</p>
      <h1>Parchment map editing with level tabs, markers, zones, and export.</h1>
    </div>

    <div class="toolbar">
      <button onclick={undo} disabled={$historyStore.past.length === 0}>Undo</button>
      <button onclick={redo} disabled={$historyStore.future.length === 0}>Redo</button>
      <button onclick={() => zoomActiveLevel(0.1)}>Zoom In</button>
      <button onclick={() => zoomActiveLevel(-0.1)}>Zoom Out</button>
      <button onclick={centerActiveLevel}>Center</button>
      <button class="accent" onclick={exportJson}>Export JSON</button>
      <button class="accent" onclick={exportPng}>Export PNG</button>
    </div>
  </header>

  <section class="tabs">
    {#each $mapStore as level}
      <button
        class:active={level.id === $activeLevelIdStore}
        onclick={() => activateLevel(level.id)}
      >
        {level.name}
      </button>
    {/each}
  </section>

  <main class="workspace">
    <Sidebar toolState={$toolStore} levels={$mapStore} activeLevelId={$activeLevelIdStore} />

    <section class="canvas-panel">
      <MapCanvas
        level={$activeLevelStore}
        toolState={$toolStore}
        selection={$selectionStore}
        onSvgReady={handleSvgReady}
      />
    </section>

    <Inspector level={$activeLevelStore} selection={$selectionStore} selectedEntity={$selectedEntityStore} />
  </main>
</div>
