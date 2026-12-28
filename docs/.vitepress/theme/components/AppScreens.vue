<script setup lang="ts">
// Three moments of an example shop: above, what the customer sees; below, what Orbel does. The screens are drawings, so a
// screen reader gets the words under them only.
const moments = [
  { id: 'sign-in', name: 'They sign in.', text: 'Passwords and sessions are included, with a limit on attempts.' },
  { id: 'order', name: 'They place an order.', text: 'They tap twice by mistake? The order is saved once.' },
  { id: 'receipt', name: 'The receipt arrives.', text: 'By email, by SMS or as a notification. If the sending fails, Orbel tries again.' },
]
</script>

<template>
  <section class="o-page o-chapter">
    <div class="o-title">
      <h2 class="o-say">Your customers see your app. Orbel does the work behind it.</h2>
      <p class="o-text">You write what makes your product different. The rest is there from the first day: files, roles, work at a fixed hour, and documentation written from your code.</p>
    </div>
    <ul class="moments">
      <li v-for="moment in moments" :key="moment.id">
        <div class="screen" :class="moment.id" aria-hidden="true">
          <template v-if="moment.id === 'sign-in'">
            <p class="head">Welcome back</p>
            <p class="field">Email</p>
            <p class="field">Password</p>
            <p class="button">Sign in</p>
          </template>
          <template v-else-if="moment.id === 'order'">
            <p class="head">Your order</p>
            <p class="line"><span>Blue lamp</span><span>1</span></p>
            <p class="line"><span>Desk chair</span><span>2</span></p>
            <p class="button">Place the order</p>
          </template>
          <template v-else>
            <p class="from"><span>Your shop</span><span>Now</span></p>
            <p class="head">Your order is confirmed</p>
            <p class="note">Thank you. The receipt is attached to this message.</p>
            <p class="file"><span>receipt.pdf</span><span>Paid</span></p>
          </template>
        </div>
        <h3>{{ moment.name }}</h3>
        <p class="o-text">{{ moment.text }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.moments {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px var(--o-gutter);
  margin: 48px 0 0;
  padding: 0;
  list-style: none;
}

/* A small piece of an app, on a light frame. */
.screen {
  display: flex;
  flex-direction: column;
  height: 288px;
  margin-bottom: 24px;
  padding: 28px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius);
  font-size: var(--t-1);
  letter-spacing: 0;
  line-height: 1.5;
}

.head {
  margin-bottom: 16px;
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.field {
  margin-bottom: 12px;
  padding: 11px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius-small);
  color: var(--vp-c-text-2);
}

.line,
.from,
.file {
  display: flex;
  justify-content: space-between;
}

.line {
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
}

.button {
  margin-top: auto;
  padding: 11px 16px;
  border-radius: var(--o-radius-small);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-weight: 500;
  text-align: center;
}

.from {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.from span + span,
.note {
  color: var(--vp-c-text-2);
}

.receipt .head {
  margin-bottom: 8px;
}

.file {
  margin-top: auto;
  padding: 11px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: var(--o-radius-small);
}

.file span + span {
  color: var(--o-leaf);
  font-weight: 500;
}

h3 {
  font-size: var(--t-3);
  font-weight: 500;
  letter-spacing: -0.012em;
  line-height: 1.4;
}

li .o-text {
  max-width: 40ch;
  margin-top: 8px;
}

@media (max-width: 860px) {
  .moments {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 28px;
  }

  .screen {
    height: auto;
    min-height: 260px;
    margin-bottom: 20px;
  }

  .button,
  .file {
    margin-top: auto;
  }
}
</style>
