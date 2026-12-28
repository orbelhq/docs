<script setup lang="ts">
import { contact, contactNote } from '../contact'
import ExchangeFrame from './ExchangeFrame.vue'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import SiteHero from './SiteHero.vue'

const kinds = [
  { name: 'A talk', text: 'We tell how a rule disappears from software, and how to keep it. For a meetup, a conference or a school.' },
  { name: 'A workshop', text: 'A small group builds a first part of an API, from the rule to the answer. Bring a computer.' },
  { name: 'Online', text: 'A demonstration to follow from home, with time for your questions.' },
]

// An evening, with a rule that someone brings.
const evening = [
  { who: 'The room', words: 'Nobody can take two bikes for the same hour.' },
  { who: 'Us', words: 'Not even a family?' },
  { who: 'The room', words: 'Then four at most, for one customer.' },
  { who: 'AI agent', words: 'Done. The rule is written, with its two tests.' },
  { who: 'The room', words: 'I try with five.' },
  { who: 'Orbel', words: 'Refused. Four bikes at most for the same hour.', strong: true, sign: 'no' },
]
</script>

<!-- No event has a date yet. When one does, it takes the place of the last section. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Bring a rule.', 'Try to break it.']" lead="We build it in front of you, with an AI agent. You attack it. We all see what Orbel stops, and what it does not.">
      <a class="o-btn" href="#write">Invite us</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <ExchangeFrame
        title="One rule, from the room to the screen."
        text="This is how an evening could go. Someone gives a rule from their work, and we ask questions until everyone reads it the same way."
        note="An AI agent writes the code in front of you. Then it is your turn to break it."
        name="An evening with Orbel"
        :lines="evening"
      />
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Three ways to meet.</h2>
      <FactGrid :facts="kinds" />
    </section>
    <NextStep id="write" title="The first date could be yours." text="No date is set yet. If you run a meetup, a conference or a school, invite us, in French or in English. People who do not code are welcome too." action="Invite us" :link="contact" :note="contactNote" />
  </div>
</template>
