<script setup lang="ts">
import { offers } from '../offers'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

const today = offers.filter(({ open }) => open)
const next = offers.filter(({ open }) => !open)
</script>

<!-- When Cloud opens, this page also shows whether it works. -->
<template>
  <div>
    <SiteHero :title="['Status']" lead="What is open today, and what we are still building." />
    <section class="o-page o-chapter o-beside">
      <h2 class="o-say">Open now.</h2>
      <RowList :rows="today" large />
    </section>
    <section class="o-page o-chapter o-beside">
      <div>
        <h2 class="o-say">In preparation.</h2>
        <p class="o-text">The first official version of the framework, 4.0, is not out yet. The documentation shows how you will work with it.</p>
      </div>
      <RowList :rows="next" large />
    </section>
  </div>
</template>

<style scoped>
.o-text {
  max-width: 36ch;
  margin-top: 16px;
}
</style>
