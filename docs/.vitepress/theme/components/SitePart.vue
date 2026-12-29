<script setup lang="ts">
// A part of a page: the words on the left, and one thing to look at on the right. White space keeps it apart from the next.
// The first slot follows the words, with the button or the link of the part.
defineProps<{ title: string; text: string; night?: boolean }>()
</script>

<template>
  <section class="o-part" :class="{ 'o-night': night }">
    <div class="o-page o-halves">
      <div class="o-tell">
        <h2 class="o-say">{{ title }}</h2>
        <p class="o-text">{{ text }}</p>
        <slot />
      </div>
      <slot name="object" />
    </div>
  </section>
</template>
