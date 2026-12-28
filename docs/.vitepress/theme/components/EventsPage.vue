<script setup lang="ts">
import { contact, contactNote } from '../contact'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import SiteHero from './SiteHero.vue'

const kinds = [
  { name: 'A talk', text: 'We tell how a rule disappears from software, and how to keep it. For a meetup, a conference or a school.' },
  { name: 'A workshop', text: 'A small group builds a first part of an API, from the rule to the answer. Bring a computer.' },
  { name: 'Online', text: 'A demonstration to follow from home, with time for your questions.' },
]

const evening = [
  'Someone in the room gives a rule from their work: when a customer can cancel, who can refund, who gets the last item.',
  'We ask questions until everyone reads it the same way.',
  'An AI agent writes the code, on the screen, in front of you.',
  'You try to break the rule. We see what Orbel stops, and what it does not.',
]
</script>

<!-- No event has a date yet. When one does, it takes the place of the last section. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Bring a rule.', 'Try to break it.']" lead="We build it in front of you, with an AI agent. You attack it. We all see what Orbel stops, and what it does not.">
      <a class="o-btn" href="#write">Invite us</a>
    </SiteHero>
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
    <NextStep id="write" title="The first date could be yours." text="No date is set yet. If you run a meetup, a conference or a school, invite us, in French or in English. People who do not code are welcome too." action="Invite us" :link="contact" :note="contactNote" />
  </div>
</template>
