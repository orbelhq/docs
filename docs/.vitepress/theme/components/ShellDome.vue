<script setup lang="ts">
import { useId } from 'vue'

// The shell of the armadillo of the logo, as a dome on the ground. One circle, then the same circle moved to the right
// for each band; one band is gray, like in the logo.
const { bands = [250, 430, 610, 790, 970], gray = 1 } = defineProps<{ bands?: number[]; gray?: number }>()

const clip = useId()
</script>

<template>
  <svg class="shell" viewBox="0 0 1200 600" aria-hidden="true">
    <defs>
      <clipPath :id="clip"><circle cx="600" cy="600" r="600" /></clipPath>
    </defs>
    <g :clip-path="`url(#${clip})`">
      <rect width="1200" height="600" class="ink" />
      <g v-for="(x, index) in bands" :key="x" class="band" :style="{ animationDelay: `${index * 40}ms` }">
        <circle :cx="600 + x" cy="612" r="624" class="gap" />
        <circle :cx="614 + x" cy="612" r="624" :class="index === gray ? 'gray' : 'ink'" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.shell {
  display: block;
}

.ink {
  fill: var(--vp-c-text-1);
}

.gap {
  fill: var(--vp-c-bg);
}

.gray {
  fill: var(--o-band);
}

.band {
  animation: open 0.7s cubic-bezier(0.2, 0.7, 0.1, 1) both;
}

@keyframes open {
  from {
    transform: translateX(420px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .band {
    animation: none;
  }
}
</style>
