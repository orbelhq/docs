<script setup lang="ts">
import { computed } from 'vue'

// The Orbel mark as an open ring, its satellite in the gap at the given angle (0 = top, clockwise).
const props = withDefaults(defineProps<{ angle?: number; stroke?: number; dot?: number; gap?: number }>(), {
  angle: 45,
  stroke: 12,
  dot: 11,
  gap: 44,
})

const radius = computed(() => 50 - Math.max(props.stroke / 2, props.dot) - 1)

function point(degrees: number): string {
  const rad = ((degrees - 90) * Math.PI) / 180

  return `${50 + radius.value * Math.cos(rad)} ${50 + radius.value * Math.sin(rad)}`
}

const ring = computed(() => {
  const start = point(props.angle + props.gap)
  const end = point(props.angle - props.gap)

  return `M ${start} A ${radius.value} ${radius.value} 0 1 1 ${end}`
})
const satellite = computed(() => point(props.angle).split(' ').map(Number))
</script>

<template>
  <svg class="orbit-mark" viewBox="0 0 100 100" aria-hidden="true">
    <path :d="ring" fill="none" stroke="currentColor" :stroke-width="stroke" stroke-linecap="round" />
    <circle :cx="satellite[0]" :cy="satellite[1]" :r="dot" fill="var(--vp-c-brand-1)" />
  </svg>
</template>
