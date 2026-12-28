<script setup lang="ts">
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import OpenQuestions from './OpenQuestions.vue'
import SiteHero from './SiteHero.vue'

// Who will look after what.
const yours = ['Your product', 'Its code']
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
      <h2>The work that will leave your desk</h2>
      <div class="crossing">
        <div class="keep">
          <h3>You keep</h3>
          <ul>
            <li v-for="name in yours" :key="name">{{ name }}</li>
          </ul>
        </div>
        <div class="leave">
          <h3>Orbel will look after</h3>
          <ul>
            <li v-for="name in ours" :key="name">{{ name }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section class="o-page o-chapter">
      <p class="try">Each change will have an address of its own. <span>Your team will try it there while your customers keep the version they know, until you say yes.</span></p>
    </section>
    <section class="o-page o-chapter">
      <h2>Once your API is online</h2>
      <FactGrid :facts="inside" />
    </section>
    <OpenQuestions look="beside" title="Before it opens." :questions="questions" />
    <NextStep title="Until Cloud opens, any server will do." text="The documentation shows how to put a project on yours." action="Read the documentation" link="/docs" />
  </div>
</template>

<style scoped>
/* The work crosses a line: what stays on the left, and what goes to Orbel, lower on the right. */
.crossing {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 40px;
}

h3 {
  margin-bottom: 16px;
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  position: relative;
  padding: 8px 0;
  font-size: var(--t-5);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.keep {
  padding: 0 40px 120px 0;
}

.leave {
  padding: 120px 0 0 clamp(32px, 5vw, 72px);
  border-left: 1px solid var(--vp-c-text-1);
}

.leave li::before {
  position: absolute;
  top: calc(8px + 0.6em - 5px);
  left: calc(-1 * clamp(32px, 5vw, 72px) - 6px);
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--o-leaf);
  content: '';
}

.try {
  max-width: 34ch;
  font-size: var(--t-6);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
  text-wrap: pretty;
}

.try span {
  color: var(--vp-c-text-2);
}

@media (max-width: 760px) {
  .crossing {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  li {
    font-size: var(--t-4);
    letter-spacing: -0.028em;
    line-height: 1.3;
  }

  .keep {
    padding: 0 0 28px;
  }

  .leave {
    margin-left: 6px;
    padding: 28px 0 0 28px;
  }

  .leave li::before {
    top: calc(8px + 0.65em - 5px);
    left: -34px;
  }
}
</style>
