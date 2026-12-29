<script setup lang="ts">
import { withBase } from 'vitepress'
import { contact, contactNote } from '../contact'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'
import SitePart from './SitePart.vue'

// The work that leaves the list of the customer.
const carried = ['Prepare a server', 'Install its updates', 'Look after the database', 'Renew the secure connection', 'Put the new version online']

// An example of the page that sums up the week.
const week = ['Thursday was your busiest day.', 'The list of orders was slow to answer.', 'Receipts failed on Tuesday. They work again.']

const questions = [
  { ask: 'When does it open?', answer: 'After the framework. No date is set yet.' },
  { ask: 'What will it cost?', answer: 'The prices are not set. You will see them before you move anything.' },
  { ask: 'Should we wait for it?', answer: 'No. Plan for your own server. If you already have people who look after servers, you may never need Orbel Cloud.' },
  { ask: 'Will we be able to leave?', answer: 'That is the plan. You will be able to take your project and your data to your own server.' },
  { ask: 'Will it host software made without Orbel?', answer: 'No. It is being prepared for Orbel projects only.' },
  { ask: 'In which country will our data be?', answer: 'This is not decided. Tell us which one you need.' },
]
</script>

<!-- Cloud is not open: only what we prepare, in the future tense, with no date and no price. -->
<template>
  <div>
    <SiteHero shape="horizon" :title="['You build the API.', 'We will run it.']" lead="Orbel Cloud will host your Orbel projects. It is not open yet.">
      <a class="o-btn" href="#work">See what will change for you</a>
    </SiteHero>

    <SitePart id="work" name="Your work" title="Keep the product. Hand over the servers." text="Orbel Cloud will do the work your customers never see. You will keep your code, your data and the moment to publish.">
      <template #object>
        <div>
          <p class="o-note">Your list, once Orbel Cloud is open</p>
          <ul class="todo">
            <li v-for="work in carried" :key="work"><s>{{ work }}</s></li>
            <li>Choose what to build next</li>
          </ul>
        </div>
      </template>
    </SitePart>

    <SitePart name="Changes" title="Try a change before your customers see it." text="Each change will have its own address. Your team will try it there, while your customers keep the version they know.">
      <template #object>
        <ol class="route">
          <li>
            <strong><mark>receipts</mark>.shop.example</strong>
            <p class="o-text">Your team tries the change</p>
          </li>
          <li class="yes">You say yes</li>
          <li>
            <strong>shop.example</strong>
            <p class="o-text">Your customers receive it</p>
          </li>
        </ol>
      </template>
    </SitePart>

    <SitePart night name="Your week" title="Know how your week went." text="Busy days, slow answers and errors will be on one page, in words that everyone in the team understands.">
      <template #object>
        <div class="week">
          <p class="o-example">Example of a week</p>
          <p v-for="line in week" :key="line">{{ line }}</p>
        </div>
      </template>
    </SitePart>

    <SitePart name="Your people" title="Open it to the right people." text="Your team will sign in with the account they already have at work. A private API will answer only the people you invite.">
      <template #object>
        <div class="ring">
          <p>Everyone else will get no answer</p>
          <div class="ring">
            <p>The customers and partners you invite will use it</p>
            <div class="ring heart">
              <p>Your team will look after it</p>
            </div>
          </div>
        </div>
      </template>
    </SitePart>

    <SitePart name="Today, and later" title="Start on your server. Move later if you want." text="The same project is meant to run in both places, so what you build now will still be good then.">
      <a class="o-btn" :href="withBase('/docs')">Read the documentation</a>
      <template #object>
        <ol class="places">
          <li>
            <span class="o-open">Today</span>
            <strong>Your server</strong>
            <p class="o-text">You look after it.</p>
          </li>
          <li>
            <span class="o-note">Later</span>
            <strong>Orbel Cloud</strong>
            <p class="o-text">We will look after it.</p>
          </li>
        </ol>
      </template>
    </SitePart>

    <OpenQuestions title="Before Orbel Cloud opens." :questions="questions" />
    <NextStep title="What do you host today?" text="Tell us what runs, and what takes your time. It will help us decide what Orbel Cloud does first." action="Tell us" :link="contact" :note="contactNote">
      <a class="o-btn line" :href="withBase('/docs')">Start building</a>
    </NextStep>
  </div>
</template>

<style scoped>
.todo {
  margin-top: 12px;
}

.todo li {
  padding: 10px 0;
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.todo s {
  color: var(--vp-c-text-2);
  text-decoration-thickness: 2px;
}

/* From one address to the other, once you say yes. */
.route strong {
  display: block;
  font-size: clamp(1.5rem, 3vw, 2.75rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.2;
}

.route mark {
  background: none;
  color: var(--o-earth);
}

.route .o-text {
  margin-top: 4px;
}

.route .yes {
  display: flex;
  align-items: center;
  min-height: 120px;
  margin: 20px 0 20px 8px;
  padding-left: 24px;
  border-left: 2px solid var(--vp-c-text-1);
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.week p + p {
  margin-top: 20px;
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

/* Your team in the middle, then the people you invite, then everyone else. */
.ring {
  padding: 20px 24px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 28px;
}

.ring .ring {
  margin-top: 20px;
  border-color: var(--vp-c-text-1);
  border-radius: 20px;
}

.ring .heart {
  padding-bottom: 72px;
  border-radius: 12px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
}

.ring p {
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.ring:not(.ring .ring) > p {
  color: var(--vp-c-text-2);
}

.heart p {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

/* One line between the two places: full where you are, empty where you will be able to go. */
.places {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.places li {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 32px 24px 0 0;
  border-top: 2px solid var(--vp-c-text-1);
}

.places li:last-child {
  border-top-style: dashed;
  border-top-color: var(--o-band);
}

.places li::before {
  position: absolute;
  top: -9px;
  left: 0;
  width: 16px;
  height: 16px;
  border: 2px solid var(--vp-c-text-1);
  border-radius: 50%;
  background: var(--vp-c-text-1);
  content: '';
}

.places li:last-child::before {
  background: var(--vp-c-bg);
}

.places strong {
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

@media (max-width: 860px) {
  .places li {
    padding-top: 24px;
  }
}
</style>
