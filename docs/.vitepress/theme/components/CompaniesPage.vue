<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

const choice = [
  { name: 'A good first part', signs: ['It already costs you time.', 'It is useful by itself.', 'Someone can still explain how it works.'] },
  { name: 'Better left for later', signs: ['It works, and nobody complains.', 'Nobody can say what it should do.', 'Everything else must change with it.'] },
]

const steps = [
  { name: 'You write', text: 'What your company does, and what goes wrong today. No technical words needed.' },
  { name: 'We choose one part', text: 'Together. If Orbel is the wrong choice for it, we tell you.' },
  { name: 'You know the price', text: 'Before we begin. It depends on the part we have chosen.' },
  { name: 'We build it', text: 'With your developers or your agency. Then you stop there, or choose the next part.' },
]

const questions = [
  { ask: 'We have no developer. Can we begin?', answer: 'Yes, but someone must look after the software once it is live. We will talk about it first.' },
  { ask: 'We are starting from nothing. Is it for us?', answer: 'Yes. We begin with a part that is useful by itself, and the next ones join it.' },
  { ask: 'Where will our data be?', answer: 'On your own server, in the country you choose. You decide who can see it, and who can change it.' },
  { ask: 'What if Orbel stops one day?', answer: 'Your software keeps running. The license lets any developer keep Orbel, change it and look after it.' },
]
</script>

<template>
  <div>
    <SiteHero shape="turned" :title="['Keep what works.', 'Rebuild one part.']" lead="We build it with your team, beside the software you have. Open to a few companies.">
      <a class="o-btn" href="#write">Start a project</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">How a first project goes.</h2>
      <ol class="steps">
        <li v-for="step in steps" :key="step.name">
          <h3>{{ step.name }}</h3>
          <p class="o-text">{{ step.text }}</p>
        </li>
      </ol>
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">Which part to choose first.</h2>
      <div class="choice">
        <div v-for="side in choice" :key="side.name">
          <h3>{{ side.name }}</h3>
          <ul>
            <li v-for="sign in side.signs" :key="sign">{{ sign }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter o-title who">
      <h2 class="o-say">You work with the people who make Orbel.</h2>
      <div>
        <p class="o-text">Nascent Tech is the team behind Orbel, and builds its own products with it. The same people will build your first part.</p>
        <p class="o-text">The first official version of Orbel is not out yet, so we begin small. <a :href="withBase('/status')">See what is ready</a></p>
      </div>
    </section>
    <OpenQuestions look="grid" title="Before you write to us." :questions="questions" />
    <NextStep id="write" title="Tell us about your software." text="Two sentences are enough to begin: what your company does, and what goes wrong today." action="Start a project" :link="contact" :note="contactNote" />
  </div>
</template>

<style scoped>
.who .o-text + .o-text {
  margin-top: 16px;
}

.choice {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 var(--o-gutter);
  margin-top: 40px;
}

.choice > div + div {
  color: var(--vp-c-text-2);
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

ul {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

ul li {
  padding: 14px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-2);
  letter-spacing: 0;
  line-height: 1.5;
}

.steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 48px 0 0;
  padding: 0;
  list-style: none;
}

/* One line goes through the steps, with a mark at each one. */
.steps li {
  position: relative;
  padding: 28px var(--o-gutter) 0 0;
}

.steps li:not(:last-child)::after {
  position: absolute;
  top: -1px;
  left: 0;
  width: 100%;
  height: 1px;
  background: var(--vp-c-text-1);
  content: '';
}

.steps li::before {
  position: absolute;
  top: -5px;
  left: 0;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--vp-c-text-1);
  content: '';
}

.steps .o-text {
  margin-top: 8px;
}

@media (max-width: 860px) {
  .steps {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  .steps li {
    padding: 0 0 28px 28px;
  }

  .steps li:last-child {
    padding-bottom: 0;
  }

  .steps li::before {
    top: 7px;
    left: -4px;
  }

  .steps li:not(:last-child)::after {
    top: 12px;
    width: 1px;
    height: 100%;
  }
}

@media (max-width: 600px) {
  .choice {
    grid-template-columns: minmax(0, 1fr);
  }

  .choice > div + div {
    margin-top: 32px;
  }
}
</style>
