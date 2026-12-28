<script setup lang="ts">
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

const evening = [
  { name: 'Someone gives an idea', text: 'It comes from their work. We ask questions until everyone sees the same thing.' },
  { name: 'An AI agent writes the code', text: 'On the screen, in front of the room, with Orbel.' },
  { name: 'The room tries to break it', text: 'We look at what happens, and talk about it together.' },
]

const kinds = [
  { name: 'Talk', text: 'We show, you ask. For a meetup, a conference or a school.' },
  { name: 'Workshop', text: 'A small group builds a first part of an API. Everyone brings a computer.' },
  { name: 'Online', text: 'A demonstration to follow from home, with time for your questions.' },
]
</script>

<!-- No event has a date yet. When one does, it comes first on this page. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Bring an idea.', 'Watch it get built.']" lead="Live, with an AI agent, in front of the room. The first evening could be in your city.">
      <a class="o-btn" :href="contact">Invite us</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">How an evening could go.</h2>
      <ol>
        <li v-for="moment in evening" :key="moment.name">
          <h3>{{ moment.name }}</h3>
          <p class="o-text">{{ moment.text }}</p>
        </li>
      </ol>
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Choose a format.</h2>
      <RowList class="kinds" :rows="kinds" large />
    </section>
    <NextStep title="Invite us to your city." text="Tell us the city, who will come, and the format you prefer. We speak French and English. People who do not code are welcome too." action="Invite us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
ol {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px var(--o-gutter);
  margin: 40px 0 0;
  padding: 0;
  list-style: none;
}

ol li {
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-text-1);
}

h3 {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.o-text {
  max-width: 38ch;
  margin-top: 8px;
}

.kinds {
  margin-top: 16px;
}

@media (max-width: 760px) {
  ol {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }
}
</style>
