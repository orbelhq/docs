<script setup lang="ts">
import { contact, contactNote } from '../contact'
import MoreLink from './MoreLink.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

const programme = [
  { moment: 'Opening', what: 'We choose one idea together.' },
  { moment: 'First half', what: 'The agent builds. We explain what it does.' },
  { moment: 'Break', what: 'You talk with the people beside you.' },
  { moment: 'Second half', what: 'You try to break it. We repair what breaks.' },
]

const talk = [
  { who: 'Someone in the room', says: 'My neighbours share their tools. I want to know who has the ladder.' },
  { who: 'Us', says: 'Can two people ask for it on the same day?' },
  { who: 'Someone in the room', says: 'Yes. The first one gets it.' },
  { who: 'Us', says: 'And if it comes back late?' },
]

const formats = [
  { name: 'Talk', good: 'A meetup, a conference, a school', need: 'A screen' },
  { name: 'Workshop', good: 'A small group that wants to build', need: 'A computer each' },
  { name: 'Online', good: 'People in several cities', need: 'A connection' },
]

const hosting = [
  { what: 'The room and the screen', who: 'You' },
  { what: 'The guests', who: 'You' },
  { what: 'The computer and the AI agent', who: 'Orbel' },
  { what: 'Someone to build and explain', who: 'Orbel' },
  { what: 'The date', who: 'Together' },
]

const questions = [
  { ask: 'What will it cost?', answer: 'The terms are not set. We will agree on them with you before we choose a date.' },
  { ask: 'In which language?', answer: 'French or English.' },
  { ask: 'Must the guests know how to code?', answer: 'No. The idea can come from anyone, and we explain each step.' },
  { ask: 'What if the agent makes a mistake?', answer: 'We will look at it together. It is a useful part of the evening.' },
  { ask: 'Can my idea stay private?', answer: 'No, the whole room will hear it. Bring one you can share.' },
]
</script>

<!-- No event has a date yet. When one does, it comes first on this page. -->
<template>
  <div>
    <SiteHero shape="cheer" :title="['Bring an idea.', 'Watch it get built.']" lead="Live, with an AI agent, in front of the room. The first evening could be in your city.">
      <a class="o-btn" href="#write">Invite us</a>
    </SiteHero>

    <SitePart name="The evening" title="One idea, from a sentence to a first version." text="The idea will come from someone in the room. Everyone will follow the work on the screen, and can stop it to ask a question.">
      <MoreLink link="#formats" name="Choose a format" />
      <template #object>
        <div class="programme">
          <p class="big">An evening with Orbel</p>
          <dl>
            <div v-for="part in programme" :key="part.moment"><dt>{{ part.moment }}</dt><dd>{{ part.what }}</dd></div>
          </dl>
        </div>
      </template>
    </SitePart>

    <SitePart name="The idea" title="A good idea fits in one sentence." text="Bring something from your work, or from your street. We will ask questions until everyone in the room sees the same thing.">
      <template #object>
        <div>
          <p class="o-example">Example</p>
          <ul class="talk">
            <li v-for="line in talk" :key="line.says" :class="{ us: line.who === 'Us' }"><span class="o-note">{{ line.who }}</span><p>{{ line.says }}</p></li>
          </ul>
        </div>
      </template>
    </SitePart>

    <SitePart id="formats" night name="Formats" title="Choose what suits your group." text="The same idea works on a stage, around a table or from home.">
      <template #object>
        <ul class="formats">
          <li v-for="format in formats" :key="format.name">
            <strong>{{ format.name }}</strong>
            <dl>
              <div><dt>Good for</dt><dd>{{ format.good }}</dd></div>
              <div><dt>You need</dt><dd>{{ format.need }}</dd></div>
            </dl>
          </li>
        </ul>
      </template>
    </SitePart>

    <SitePart name="Hosting" title="You bring the people. We bring the demonstration." text="You know your city, and we know Orbel. We will prepare the rest together.">
      <a class="o-btn" href="#write">Invite us</a>
      <template #object>
        <dl class="hosting">
          <div v-for="line in hosting" :key="line.what"><dt>{{ line.what }}</dt><dd :class="{ both: line.who === 'Together' }">{{ line.who }}</dd></div>
        </dl>
      </template>
    </SitePart>

    <OpenQuestions title="Before you invite us." :questions="questions" />
    <NextStep id="write" title="Where should the first one be?" text="Tell us the city, how many people could come, and the format you prefer." action="Invite us" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.programme {
  padding: 32px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: var(--o-radius);
}

.big {
  max-width: 9ch;
  font-size: calc(var(--o-display) * 0.6);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.programme dl {
  margin-top: 48px;
}

.programme dl div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
  gap: 4px 24px;
  padding: 14px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.programme dl div:last-child {
  padding-bottom: 0;
}

dt {
  color: var(--vp-c-text-2);
}

dt,
dd {
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

/* Two voices: the one who has the idea, and the one who asks. */
.talk {
  display: grid;
  gap: 20px;
  margin-top: 16px;
}

.talk li {
  width: 78%;
}

.talk .us {
  margin-left: auto;
}

.talk p {
  margin-top: 4px;
  padding: 16px 20px;
  border: 1px solid var(--vp-c-text-1);
  border-radius: 0 var(--o-radius) var(--o-radius) var(--o-radius);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.talk .us p {
  border-radius: var(--o-radius) 0 var(--o-radius) var(--o-radius);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.talk .us span {
  display: block;
  text-align: right;
}

.formats li {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 24px;
  padding: 28px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.formats li:first-child {
  padding-top: 0;
  border: 0;
}

.formats li:last-child {
  padding-bottom: 0;
}

.formats strong {
  font-size: clamp(2rem, 3.6vw, 3.25rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.formats dl {
  display: grid;
  gap: 12px;
}

.hosting div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24px;
  padding: 20px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.hosting div:first-child {
  padding-top: 0;
  border: 0;
}

.hosting div:last-child {
  padding-bottom: 0;
}

.hosting dd {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

.hosting .both {
  color: var(--o-leaf);
}

@media (max-width: 860px) {
  .programme {
    padding: 24px;
  }

  .talk li {
    width: 88%;
  }
}

@media (max-width: 600px) {
  .programme dl div,
  .formats li {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
