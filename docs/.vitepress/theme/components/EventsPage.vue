<script setup lang="ts">
import { contact, contactNote } from '../contact'
import RowList from './RowList.vue'
import SiteHero from './SiteHero.vue'

const kinds = [
  { name: 'Talk', text: 'We show, you ask. For a meetup, a conference or a school.' },
  { name: 'Workshop', text: 'A small group builds a first part of an API. Everyone brings a computer.' },
  { name: 'Online', text: 'A demonstration to follow from home, with time for your questions.' },
]
</script>

<!-- No event has a date yet. When one does, its poster takes the place of the empty one. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Bring an idea.', 'Watch it get built.']" lead="Live, with an AI agent, in front of the room. The first evening could be yours.">
      <a class="o-btn" href="#write">Invite us</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2>How an evening could go</h2>
      <div class="evening">
        <p>Someone in the room gives an idea from their work. We ask questions until everyone sees the same thing.</p>
        <p>An AI agent writes the code on the screen. Then the room tries to break it, and we look at what happens together.</p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Pick a format.</h2>
      <RowList :rows="kinds" large />
    </section>
    <section id="write" class="o-page o-chapter">
      <div class="poster">
        <h2>The first date could be yours.</h2>
        <dl>
          <div v-for="blank in ['Date', 'City', 'Host']" :key="blank"><dt>{{ blank }}</dt></div>
        </dl>
        <div class="call">
          <p class="o-text">Tell us the city, who will come, and the format you prefer. We speak French and English. People who do not code are welcome too.</p>
          <div>
            <a class="o-btn" :href="contact">Invite us</a>
            <p class="o-note">{{ contactNote }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.evening {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px clamp(40px, 6vw, 88px);
  margin-top: 28px;
  font-size: var(--t-4);
  letter-spacing: -0.028em;
  line-height: 1.4;
}

.evening p {
  text-wrap: pretty;
}

.o-say {
  margin-bottom: 12px;
}

/* A poster with nothing printed on its three lines yet. */
.poster {
  max-width: 880px;
  margin-inline: auto;
  padding: clamp(28px, 5vw, 64px);
  border: 1px solid var(--vp-c-text-1);
}

.poster h2 {
  max-width: 12ch;
  font-size: var(--t-6);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

dl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  margin: clamp(96px, 14vw, 180px) 0 0;
}

dl div {
  padding-top: 8px;
  border-top: 1px solid var(--vp-c-text-1);
}

dt {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.call {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 40px;
}

.o-note {
  margin-top: 12px;
}

@media (max-width: 760px) {
  .evening,
  .call {
    grid-template-columns: minmax(0, 1fr);
  }

  .evening {
    font-size: var(--t-3);
    letter-spacing: -0.012em;
  }

  dl {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
  }
}
</style>
