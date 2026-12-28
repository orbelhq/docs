<script setup lang="ts">
import { withBase } from 'vitepress'
import FactGrid from './FactGrid.vue'
import NextStep from './NextStep.vue'
import QuestionList from './QuestionList.vue'
import SiteHero from './SiteHero.vue'

// The same week in the example shop, told twice.
const week = [
  {
    day: 'Monday',
    without: 'The new version goes online. Nobody notices.',
    withOrbel: 'The shop had written this rule in Orbel, so the new version is stopped. The limit is put back, then it goes online.',
  },
  {
    day: 'Saturday',
    without: 'A customer cancels at 8 am and pays nothing. The bike stays in the shop.',
    withOrbel: 'An ordinary day at the shop.',
  },
  { day: 'A month later', without: 'The owner checks the accounts. The money is missing.', withOrbel: 'The accounts match the rule.' },
]

const languages = [
  { name: 'PHP', link: 'https://github.com/orbelhq/php-framework' },
  { name: 'Go', link: 'https://github.com/orbelhq/go-framework' },
  { name: 'Rust', link: 'https://github.com/orbelhq/rust-framework' },
  { name: 'Node.js', link: 'https://github.com/orbelhq/node-framework' },
  { name: 'Kotlin', link: 'https://github.com/orbelhq/kotlin-framework' },
]

const uses = [
  { name: 'A booking service', text: 'Customers reserve, change and cancel. You decide what happens when two people want the same place.' },
  { name: 'An online shop', text: 'Orders, payments with the service you choose, and a stock that follows each sale.' },
  { name: 'A mobile app', text: 'Your customers sign in, receive notifications and send photos. The app and the website show the same thing.' },
  { name: 'A tool for your teams', text: 'Each person sees and changes what concerns their work, and nothing else.' },
  { name: 'A service for other companies', text: 'Each company that pays you works in its own space, with its own data.' },
  { name: 'A connection for your partners', text: 'You give a partner a key. You know what they do with it, and you can take it back.' },
]

const ready = [
  { name: 'Sign-in', text: 'A password, a one-time code, a fingerprint, Google or Apple. You choose what to offer.' },
  { name: 'Who can do what', text: 'A customer, an employee and a manager do not have the same rights.' },
  { name: 'Messages', text: 'By email, by SMS or as a notification on the phone.' },
  { name: 'Files', text: 'Photos, invoices and contracts, kept and shown only to the right people.' },
  { name: 'What happens later', text: 'A reminder the day before, a report every Monday morning.' },
  { name: 'Other services', text: 'You decide what your customers see when the payment service is down.' },
  { name: 'Protection', text: 'Someone who tries a thousand passwords is stopped.' },
  { name: 'A guide for partners', text: 'Orbel writes it from your project, so it says what your API really does.' },
  { name: 'What went wrong', text: 'You can find what happened, when, and which customer it touched.' },
]

// A change asked to an AI agent, and what Orbel does with it.
const exchange = [
  { who: 'You', words: 'Let customers change their booking from the app.' },
  { who: 'AI agent', words: 'Done. They can now choose another bike.' },
  { who: 'Orbel', words: 'Stopped. With this change, two customers can book the same bike.' },
  { who: 'AI agent', words: 'Corrected. A bike already booked cannot be chosen.' },
  { who: 'Orbel', words: 'Accepted.' },
]

const growth = [
  { name: 'The first day', text: 'One small server is enough. You put a first part online and your customers use it.' },
  { name: 'When customers arrive', text: 'You can add servers without starting the project again.' },
  { name: 'When your business changes', text: 'You add a part next to the others. The rules you have already written are checked again.' },
]

const questions = [
  { ask: 'Can I use it today?', answer: 'Version 4.0, the first official one, is in preparation. No company runs it in production yet. We are opening a first project to a few companies before it is out.' },
  { ask: 'Do I need to know how to code?', answer: 'You need someone who does. You bring the rules of your business. A developer writes the code, alone or with an AI agent.' },
  { ask: 'What does Orbel not catch?', answer: 'A rule that nobody has written. Orbel checks the rules of your project, not the ones you have in mind. Your team still reads what matters before it goes online.' },
  { ask: 'Which language should we choose?', answer: 'The one your team already knows. Orbel gives the same result in PHP, Go, Rust, Node.js and Kotlin.' },
  { ask: 'Does it replace our website or our app?', answer: 'No. They keep their design and ask your API for what they need. Orbel does not draw pages.' },
  { ask: 'What does it cost?', answer: 'The framework is free, under an open source licence. You pay for your developer and your server. We plan to earn our living with hosting and with the help we give to companies.' },
]
</script>

<template>
  <div>
    <SiteHero shape="dome" :title="['Orbel', 'Framework']" lead="Build JSON APIs for production. Free and open source. Version 4.0 is in preparation.">
      <a class="o-btn" :href="withBase('/docs')">Documentation</a>
      <a class="o-btn line" href="https://github.com/orbelhq">GitHub</a>
    </SiteHero>
    <section class="o-page o-chapter">
      <h2 class="o-say">Your business runs on rules. <span>Your software changes every week, and one change is enough to lose one.</span> Orbel helps you keep the ones you have written.</h2>
    </section>
    <section class="o-page o-chapter">
      <h2>One mistake, two endings</h2>
      <p class="o-text story">Example: a bike rental shop lets its customers cancel for free until 6 pm the day before. On Monday, a developer or an AI agent changes the bookings. The limit is lost on the way.</p>
      <div class="week">
        <p class="head">Without Orbel</p>
        <p class="head with">With Orbel</p>
        <template v-for="moment in week" :key="moment.day">
          <h3>{{ moment.day }}</h3>
          <p>{{ moment.without }}</p>
          <p class="with">{{ moment.withOrbel }}</p>
        </template>
      </div>
    </section>
    <section class="o-page o-chapter">
      <h2>What you can build with it</h2>
      <FactGrid :facts="uses" wide />
    </section>
    <section class="o-page o-chapter">
      <div class="o-panel">
        <h2>Your team does not start from zero</h2>
        <FactGrid :facts="ready" />
      </div>
    </section>
    <section class="o-page o-chapter agents">
      <div>
        <h2>Let AI agents write, and keep control</h2>
        <p class="o-text">An agent can write in an hour what took a week. It can also forget a rule that nobody repeated. Once the rule is written in Orbel, the change that breaks it is stopped.</p>
      </div>
      <dl>
        <div v-for="line in exchange" :key="line.words" :class="{ orbel: line.who === 'Orbel' }">
          <dt>{{ line.who }}</dt>
          <dd>{{ line.words }}</dd>
        </div>
      </dl>
    </section>
    <section class="o-page o-chapter">
      <h2>Start small, add the rest later</h2>
      <ol>
        <li v-for="step in growth" :key="step.name">
          <h3>{{ step.name }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </section>
    <section class="o-page o-chapter">
      <h2>In the language your team knows</h2>
      <ul class="languages">
        <li v-for="language in languages" :key="language.name"><a :href="language.link">{{ language.name }}</a></li>
      </ul>
      <p class="o-text own">What you build with Orbel belongs to you. <a :href="withBase('/docs')">Read the documentation</a></p>
    </section>
    <QuestionList title="Before you start" :questions="questions" />
    <NextStep title="Start with one rule of your business." action="Read the documentation" link="/docs" />
  </div>
</template>

<style scoped>
.o-say span {
  color: var(--vp-c-text-2);
}

.story {
  max-width: 58ch;
  margin-top: 20px;
}

.week {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 5fr) minmax(0, 5fr);
  margin-top: clamp(40px, 5vw, 64px);
}

.week > * {
  padding: 28px var(--o-gutter) 28px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.week .head {
  border: 0;
  padding-block: 0 16px;
  font-size: 16px;
}

.week .head:first-child {
  grid-column: 2;
}

h3 {
  font-size: 16px;
  font-weight: 500;
  line-height: 32px;
}

.week p {
  color: var(--vp-c-text-2);
  font-size: clamp(20px, 1.9vw, 24px);
  letter-spacing: -0.02em;
  line-height: 1.35;
  text-wrap: pretty;
}

.week .with {
  padding-right: 0;
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.agents {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 40px var(--o-gutter);
}

.agents .o-text {
  margin-top: 16px;
}

.agents dl {
  margin: 0;
}

.agents dl div {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  align-items: baseline;
  padding: 18px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}

.agents dl div:first-child {
  padding-top: 0;
}

.agents dt {
  font-size: 16px;
}

.agents dd {
  margin: 0;
  font-size: clamp(20px, 2.1vw, 28px);
  letter-spacing: -0.03em;
  line-height: 1.25;
}

.agents .orbel {
  color: var(--vp-c-text-1);
}

.agents .orbel dd {
  font-weight: 500;
}

ol {
  margin-top: 32px;
  padding: 0;
  list-style: none;
}

ol li {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 8px var(--o-gutter);
  align-items: baseline;
  padding: 24px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

ol h3 {
  font-size: clamp(28px, 4vw, 54px);
  letter-spacing: -0.045em;
  line-height: 1.08;
}

ol p {
  color: var(--vp-c-text-2);
  font-size: 18px;
  line-height: 1.5;
}

.languages {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.45em;
  margin: 32px 0 28px;
  font-size: clamp(44px, 8.2vw, 112px);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 1.12;
  list-style: none;
}

.languages a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.12em;
}

.own {
  max-width: 58ch;
}

@media (max-width: 760px) {
  .agents,
  ol li {
    grid-template-columns: minmax(0, 1fr);
  }

  .week {
    grid-template-columns: minmax(0, 1fr);
  }

  .week .head {
    display: none;
  }

  .week h3 {
    padding: 28px 0 8px;
  }

  .week p {
    padding: 0 0 20px;
    border: 0;
  }

  .week p::before {
    display: block;
    font-size: 16px;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 1.6;
    content: 'Without Orbel';
  }

  .week .with::before {
    content: 'With Orbel';
  }

  .week .with:empty {
    display: none;
  }
}
</style>
