<script lang="ts">
  import type { Marker } from '$lib/types';

  let { marker, selected = false } = $props<{
    marker: Marker;
    selected?: boolean;
  }>();

  const bubbleFill = $derived(marker.color ?? '#d8493d');
</script>

<g class:selected>
  <g transform={`translate(${marker.position[0]} ${marker.position[1]})`}>
    <ellipse class="shadow" cx="0" cy="18" rx="10" ry="5" />
    <path
      class="pin"
      d="M 0 -24 C 12 -24 20 -15 20 -3 C 20 12 7 20 0 30 C -7 20 -20 12 -20 -3 C -20 -15 -12 -24 0 -24 Z"
      fill={bubbleFill}
    />
    <circle cx="0" cy="-6" r="12" fill="rgba(255,255,255,0.22)" />

    {#if marker.type === 'pin'}
      <circle class="glyph" cx="0" cy="-7" r="4.5" />
    {:else if marker.type === 'house'}
      <path class="glyph" d="M -9 -3 L 0 -12 L 9 -3 V 8 H -9 Z M -3 8 V 1 H 3 V 8" />
    {:else if marker.type === 'exit'}
      <path class="glyph" d="M -9 -8 H 2 V -13 L 12 -4 L 2 5 V 0 H -9 Z" />
    {:else if marker.type === 'poi'}
      <path class="glyph" d="M 0 -13 L 8 -5 L 0 3 L -8 -5 Z" />
    {:else if marker.type === 'quest'}
      <path class="glyph" d="M 0 -13 L 3 -4 L 12 -4 L 5 2 L 8 11 L 0 6 L -8 11 L -5 2 L -12 -4 L -3 -4 Z" />
    {:else if marker.type === 'cave'}
      <path class="glyph" d="M -11 7 C -11 -4 -6 -12 0 -12 C 6 -12 11 -4 11 7 Z" />
    {:else if marker.type === 'stairs'}
      <path class="glyph line" d="M -11 7 H -4 V 1 H 2 V -5 H 9" />
    {:else if marker.type === 'treasure'}
      <path class="glyph" d="M -10 -2 H 10 V 9 H -10 Z M -12 -8 H 12 V -2 H -12 Z" />
      <path class="glyph line" d="M 0 -8 V 9" />
    {:else if marker.type === 'npc'}
      <circle class="glyph-fill" cx="0" cy="-9" r="5" />
      <path class="glyph" d="M -11 8 C -8 -1 8 -1 11 8 Z" />
    {:else if marker.type === 'shop'}
      <path class="glyph" d="M -11 -3 H 11 L 8 -10 H -8 Z M -8 -3 V 9 H 8 V -3" />
      <path class="glyph line" d="M -11 -3 C -8 2 -4 2 0 -3 C 4 2 8 2 11 -3" />
    {:else if marker.type === 'danger'}
      <path class="glyph" d="M 0 -13 L 12 10 H -12 Z" />
      <path class="glyph line" d="M 0 -6 V 2 M 0 7 V 8" />
    {/if}
  </g>
</g>

<style>
  .shadow {
    fill: rgba(57, 38, 16, 0.26);
    filter: blur(2px);
  }

  .pin {
    stroke: rgba(94, 44, 21, 0.4);
    stroke-width: 1.6;
    filter: drop-shadow(0 7px 10px rgba(44, 27, 13, 0.24));
  }

  .glyph,
  .glyph-fill {
    fill: #fff6db;
    stroke: #fff6db;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.8;
  }

  .line {
    fill: none;
  }

  g.selected .pin {
    stroke: #fff2ba;
    stroke-width: 2.4;
  }
</style>
