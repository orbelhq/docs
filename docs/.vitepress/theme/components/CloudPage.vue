<script setup lang="ts">
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

// Who will look after what.
const yours = ['Your product', 'Its code', 'Your data', 'The moment to publish']
const ours = ['Putting a version online', 'The servers and their updates', 'The database', 'The secure connection']

const inside = [
  { name: 'The week at a glance', text: 'Busy days, slow answers and errors will be on one page.' },
  { name: 'Your whole team', text: 'Everyone will work in the same place, with the account they already have at work.' },
  { name: 'A private API', text: 'Only the customers and the partners you invite will reach it.' },
]

const questions = [
  { ask: 'When does it open?', answer: 'After the framework. No date is set yet.' },
  { ask: 'What will it cost?', answer: 'The prices will be announced at the opening.' },
  { ask: 'Will we be able to leave?', answer: 'Yes. The same project is meant to run on your server and on Orbel Cloud, so you will be able to move either way.' },
  { ask: 'Which one will suit us?', answer: 'Orbel Cloud, if nobody in your team wants to look after servers. Your own server, if you already have people for it.' },
]
</script>

<!-- Cloud is not open: only what is decided, in the future tense, with no date and no price. -->
<template>
  <div>
    <SiteHero shape="horizon" :title="['You build the API.', 'We will run it.']" lead="Orbel Cloud will host your Orbel projects. It is not open yet.">
      <a class="o-btn" href="#work">See who will do what</a>
    </SiteHero>
    <section id="work" class="o-page o-chapter">
      <h2 class="o-say">You write the product. We look after what is under it.</h2>
      <div class="crossing">
        <div>
          <h3>You will keep</h3>
          <ul>
            <li v-for="name in yours" :key="name">{{ name }}</li>
          </ul>
        </div>
        <div>
          <h3>Orbel will look after</h3>
          <ul>
            <li v-for="name in ours" :key="name">{{ name }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter">
      <div class="o-title">
        <h2 class="o-say">Try a change before your customers see it.</h2>
        <p class="o-text">Each change will have an address of its own. Your team opens it and tries it, while your customers keep the version they know.</p>
      </div>
      <div class="versions">
        <p><span>Your customers</span><strong>shop.example</strong><span>The version they know</span></p>
        <p><span>Your team</span><strong><mark>receipts</mark>.shop.example</strong><span>The change, waiting for your yes</span></p>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2 class="o-say">What you will see once it is online.</h2>
      <FactGrid :facts="inside" />
    </section>
    <OpenQuestions look="lines" title="What you may want to know." :questions="questions" />
    <NextStep title="Until Cloud opens, any server will do." text="The documentation shows how to put a project on yours." action="Read the documentation" link="/docs" />
  </div>
</template>

<style scoped>
.crossing,
.versions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin-top: 40px;
}

h3 {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

ul {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 16px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.3;
}

/* Two versions of the same project, each one at its address. */
.versions p {
  display: grid;
  gap: 4px;
  padding: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius);
}

.versions p + p {
  border-color: var(--vp-c-text-1);
}

.versions span {
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.versions strong {
  font-size: var(--t-4);
  font-weight: 500;
  letter-spacing: -0.028em;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

mark {
  background: none;
  color: var(--o-earth);
}

@media (max-width: 760px) {
  .crossing,
  .versions {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  .versions {
    gap: 16px;
  }

  li {
    font-size: var(--t-3);
    letter-spacing: -0.012em;
    line-height: 1.4;
  }
}
</style>
