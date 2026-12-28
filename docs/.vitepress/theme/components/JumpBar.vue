<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// The parts of a long page, in a bar that stays in view and marks the one that the visitor reads.
const { places } = defineProps<{ places: { id: string; name: string }[] }>()

const here = ref('')
const bar = ref<HTMLElement>()
let observer: IntersectionObserver | undefined

// On a phone the bar is wider than the screen: the current name comes into view, and the page does not move.
function mark(id: string): void {
  here.value = id
  const link = bar.value?.querySelector<HTMLElement>(`[href="#${id}"]`)
  if (link) bar.value!.scrollTo({ left: link.offsetLeft - bar.value!.clientWidth / 2 + link.offsetWidth / 2 })
}

onMounted(() => {
  observer = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => isIntersecting && mark(target.id)), { rootMargin: '-64px 0px -75% 0px' })
  places.forEach(({ id }) => observer!.observe(document.getElementById(id)!))
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <nav class="jump" aria-label="On this page">
    <div ref="bar" class="o-page">
      <a v-for="place in places" :key="place.id" :href="`#${place.id}`" :aria-current="here === place.id ? 'true' : undefined">{{ place.name }}</a>
    </div>
  </nav>
</template>

<style scoped>
.jump {
  position: sticky;
  z-index: 10;
  top: 0;
  border-block: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.o-page {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 28px;
  overflow-x: auto;
  scrollbar-width: none;
}

a {
  flex: none;
  padding: 18px 0;
  border-bottom: 2px solid transparent;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

a:is(:hover, [aria-current]) {
  color: var(--vp-c-text-1);
}

a[aria-current] {
  border-color: var(--o-earth);
  font-weight: 500;
}

/* The bar goes on after the edge of a phone: the last name fades. */
@media (max-width: 860px) {
  .o-page {
    mask-image: linear-gradient(to right, #000 calc(100% - 64px), transparent);
  }
}
</style>
