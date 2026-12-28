<script setup lang="ts">
// What Orbel shows before a version goes online, for an example shop. One line is a mistake, and the reader finds it.
const changes = [
  { what: 'See the products', who: 'Everyone', change: 'No change' },
  { what: 'Place an order', who: 'Signed-in customers', change: 'No change' },
  { what: 'Refund an order', who: 'The team of the shop', change: 'Opens', sign: 'yes' },
  { what: 'Read all the receipts', who: 'Everyone', change: 'Opens', sign: 'no' },
]
</script>

<template>
  <section class="o-page o-chapter">
    <div class="top">
      <h2 class="o-say">See what opens before you publish.</h2>
      <p class="o-text">You, a colleague or an AI agent changed the code. Orbel checks it, shows who will reach what, and waits for your yes.</p>
    </div>
    <div>
      <table>
        <caption>A new version of an example shop</caption>
        <thead>
          <tr><th scope="col">What</th><th scope="col">Who can do it</th><th scope="col">Since last time</th></tr>
        </thead>
        <tbody>
          <tr v-for="line in changes" :key="line.what" :class="{ changed: line.sign }">
            <th scope="row">{{ line.what }}</th>
            <td>{{ line.who }}</td>
            <td><span :class="line.sign && ['o-sign', line.sign]">{{ line.change }}</span></td>
          </tr>
        </tbody>
      </table>
      <p class="ask"><span>Publish these changes?</span><span>Waiting for your answer</span></p>
    </div>
    <p class="o-text after">All the receipts, open to everyone? That was not the plan. You say no, and nothing changes for your customers.</p>
  </section>
</template>

<style scoped>
.top {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px var(--o-gutter);
  align-items: end;
  margin-bottom: 40px;
}

.top .o-text {
  max-width: 48ch;
}

table {
  display: table;
  width: 100%;
  margin: 0;
  table-layout: fixed;
}

caption {
  padding-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
  text-align: left;
}

:is(th, td) {
  padding: 20px 24px 20px 0;
  border: 0;
  background: none;
  font-size: var(--t-3);
  font-weight: 400;
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-align: left;
}

thead th {
  padding-block: 12px;
  color: var(--vp-c-text-2);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

tr {
  border: 0;
  background: none;
}

tbody tr {
  border-top: 1px solid var(--vp-c-divider);
}

td {
  color: var(--vp-c-text-2);
}

.changed :is(th, td) {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.ask {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 24px;
  padding: 20px 0;
  border-top: 1px solid var(--vp-c-text-1);
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.ask span + span {
  color: var(--vp-c-text-2);
  font-size: var(--t-2);
  font-weight: 400;
  letter-spacing: 0;
  line-height: 1.5;
}

.after {
  max-width: 62ch;
  margin-top: 24px;
}

@media (max-width: 760px) {
  .top {
    grid-template-columns: minmax(0, 1fr);
    margin-bottom: 28px;
  }

  thead {
    position: absolute;
    opacity: 0;
  }

  tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px 16px;
    padding: 16px 0;
  }

  tbody :is(th, td) {
    padding: 0;
  }

  tbody th {
    grid-column: 1 / -1;
  }

  tbody td {
    font-size: var(--t-2);
    letter-spacing: 0;
    line-height: 1.5;
  }
}
</style>
