<script setup lang="ts">
import { offers } from '../offers'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'
</script>

<!-- When Cloud opens, its state takes the place of the last section. -->
<template>
  <div>
    <SiteHero :title="['Status']" lead="What you can use today, and what we are still building." />
    <section class="o-page o-chapter">
      <RowList :rows="offers" heading="h2" large />
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>Services online</h2>
      <p class="o-text">Orbel does not host anything for its users yet. When Orbel Cloud opens, this page will show whether it works, and what happened when it did not.</p>
    </section>
  </div>
</template>
