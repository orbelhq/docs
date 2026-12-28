<script setup lang="ts">
import SiteHero from './SiteHero.vue'

// Add the name, the address and the contact of the publisher here as soon as they are known.
const notice = [
  { name: 'Who publishes this site', lines: ['Orbel, an open source project: github.com/orbelhq'] },
  { name: 'Who hosts it', lines: ['GitHub, Inc., with GitHub Pages', '88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States'] },
  { name: 'Your data', lines: ['This site has no form and no account. It sets no cookie and does not measure your visits.', 'Your browser keeps one choice, light or dark, and does not send it to us.', 'GitHub, which hosts the site, and Google, which serves its font, receive your IP address when a page opens.'] },
  { name: 'What you may reuse', lines: ['The code of Orbel is under the MIT license: you may use it, change it and sell what you build with it.', 'The name and the logo of Orbel stand for the project. Please do not use them for another one.'] },
]
</script>

<template>
  <div>
    <SiteHero :title="['Legal notice']" lead="Who is behind this site, and what it does with your data." />
    <section class="o-page o-chapter">
      <dl>
        <div v-for="part in notice" :key="part.name" class="o-beside">
          <dt>{{ part.name }}</dt>
          <dd class="o-text"><p v-for="line in part.lines" :key="line">{{ line }}</p></dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
dl {
  margin: 0;
}

.o-beside {
  padding: 32px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.o-beside:first-child {
  padding-top: 0;
}

dt {
  font-size: clamp(22px, 2vw, 28px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

dd {
  margin: 0;
}

dd p + p {
  margin-top: 10px;
}
</style>
