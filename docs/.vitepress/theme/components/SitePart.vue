<script setup lang="ts">
// A part of a page: its name on the line that opens it, the words on the left, and one thing to look at on the right.
// The first slot follows the words, with the button or the link of the part.
defineProps<{ name: string; title: string; text: string; night?: boolean }>()
</script>

<template>
  <section class="o-part" :class="{ 'o-night': night }">
    <div class="o-page">
      <p class="o-mark">{{ name }}</p>
      <div class="o-halves">
        <div class="o-tell">
          <h2 class="o-say">{{ title }}</h2>
          <p class="o-text">{{ text }}</p>
          <slot />
        </div>
        <slot name="object" />
      </div>
    </div>
  </section>
</template>
