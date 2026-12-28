<script setup lang="ts">
import { data as posts } from '../blog.data'
import { contact } from '../contact'
import FactGrid from './FactGrid.vue'
import PostList from './PostList.vue'
import SiteHero from './SiteHero.vue'

const kinds = [
  { name: 'A talk', text: 'We tell how a rule disappears from software, and how to keep it. For a meetup, a conference or a school.' },
  { name: 'A workshop', text: 'A small group builds a first part of an API, from the rule to the answer. Bring a computer.' },
  { name: 'Online', text: 'A demonstration to follow from home, with time for your questions.' },
]

const evening = [
  'Someone in the room gives a rule from their work.',
  'We ask questions until everyone reads it the same way.',
  'An AI agent writes the code, on the screen, in front of you.',
  'You try to break the rule. We see what Orbel stops, and what it does not.',
]
</script>

<!-- No event has a date yet. When one does, it takes the place of the sentence in the gray panel. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Orbel', 'Events']" lead="Meet the people who make Orbel, and the people who build with it." />
    <section class="o-page o-chapter come">
      <h2 class="o-say">Come with a rule from your own work.</h2>
      <div class="o-text">
        <p>When a customer can cancel. Who can refund. What happens when two people buy the last item.</p>
        <p>We will build it in front of you, try to break it, and answer your questions. People who do not code are welcome too.</p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <div class="o-panel next">
        <h2>The first date is not set yet.</h2>
        <p class="o-text">It will be here first, with the place and the way to join.</p>
      </div>
    </section>
    <section class="o-page o-chapter o-beside">
      <h2>One rule, from the room to the screen</h2>
      <ol class="o-steps">
        <li v-for="step in evening" :key="step">{{ step }}</li>
      </ol>
    </section>
    <section class="o-page o-chapter">
      <h2>Three ways to meet</h2>
      <FactGrid :facts="kinds" />
    </section>
    <section class="o-page o-chapter meet">
      <h2>You run a meetup or a conference</h2>
      <div class="o-text">
        <p>Invite us. We come to show how a company keeps its rules when AI agents write its software, in French or in English.</p>
        <a class="o-btn" :href="contact">Write to us</a>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>While you wait, the blog</h2>
      <PostList class="news" :posts="posts.slice(0, 3)" />
    </section>
  </div>
</template>

<style scoped>
.news {
  margin-top: 24px;
}

.next {
  display: grid;
  align-content: space-between;
  gap: 48px;
  min-height: clamp(260px, 24vw, 340px);
}

.next h2 {
  font-size: clamp(36px, 5.4vw, 76px);
  letter-spacing: -0.05em;
  line-height: 1.02;
}

.come {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 32px var(--o-gutter);
  align-items: end;
}

.meet {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 20px var(--o-gutter);
}

.meet h2 {
  max-width: 14ch;
}

.meet .o-text {
  max-width: 52ch;
}

.come p + p {
  margin-top: 1em;
}

.meet .o-btn {
  margin-top: 28px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  text-decoration: none;
}

@media (max-width: 760px) {
  .come,
  .meet {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
