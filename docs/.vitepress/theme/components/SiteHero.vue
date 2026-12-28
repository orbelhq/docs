<script setup lang="ts">
import { withBase } from 'vitepress'
import ShellDome from './ShellDome.vue'

// The first screen of a page of the site: a few words on black, and one shape. Each page has its own view of the shell,
// and a page shows it only once. Jobs and Events are about people, so Orbi stands there instead.
const { title, lead, shape } = defineProps<{ title: string[]; lead: string; shape?: 'quarter' | 'dome' | 'horizon' | 'turned' | 'steps' | 'whole' | 'orbi' | 'cheer' }>()

const views = {
  quarter: { bands: [170, 350, 530, 710], gray: 1 },
  dome: { bands: [250, 430, 610, 790, 970], gray: 1 },
  horizon: { bands: [250, 430, 610, 790, 970], gray: 2 },
  turned: { bands: [650, 830, 1010], gray: 1 },
  whole: { bands: [330, 510, 690, 870, 1050], gray: 2 },
  steps: { bands: [60, 140, 240, 360, 500, 660], gray: 3 },
}
</script>

<template>
  <section class="hero o-night" :class="shape ?? 'bare'">
    <img v-if="shape === 'orbi' || shape === 'cheer'" class="shape" :src="withBase(shape === 'orbi' ? '/orbi-hello-reverse.svg' : '/orbi-cheer-reverse.svg')" alt="" />
    <ShellDome v-else-if="shape" class="shape" v-bind="views[shape]" />
    <div class="o-page">
      <h1><template v-for="(line, index) in title" :key="line"><br v-if="index" />{{ line }}</template></h1>
      <p class="lead">{{ lead }} <slot name="lead" /></p>
      <p v-if="$slots.default" class="actions"><slot /></p>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --radius: min(82svh, 54vw);

  position: relative;
  margin-top: -1px; /* no thin line under the header when the browser zooms */
  display: flex;
  align-items: center;
  overflow: clip;
  min-height: calc(100svh - 88px);
  border-bottom: 1px solid var(--vp-c-divider);
}

.shape {
  position: absolute;
  bottom: 0;
  left: calc(100% - var(--radius));
  width: calc(2 * var(--radius));
}

.o-page {
  position: relative;
  width: 100%;
  padding-block: 32px calc(18svh + 32px);
}

.hero h1 {
  font-size: clamp(48px, min(7.8vw, 15svh), 124px);
  letter-spacing: -0.055em;
  line-height: 0.96;
}

.quarter h1 {
  font-size: clamp(34px, min(5.7vw, 11svh), 92px);
  letter-spacing: -0.05em;
  line-height: 1;
  white-space: nowrap;
}

.lead {
  max-width: 34ch;
  text-wrap: balance;
  margin-top: 28px;
  color: var(--vp-c-text-2);
  font-size: clamp(18px, 1.5vw, 21px);
  line-height: 1.5;
}

.quarter .lead {
  max-width: none;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 36px;
}

/* The whole shell, a little cut by the edge. */
.dome {
  --radius: min(60svh, 31vw);
}

.dome .shape {
  left: calc(100% - 1.8 * var(--radius));
}

/* So large that only its top rises, like the ground seen from the sky. */
.horizon .shape {
  bottom: auto;
  left: -12vw;
  top: 68%;
  width: 124vw;
}

.horizon .o-page {
  padding-bottom: calc(32svh + 32px);
}

/* The whole shell, on the ground of the page. */
.whole {
  --radius: min(56svh, 24vw);
}

.whole .shape {
  left: auto;
  right: max(var(--o-edge), calc((100vw - 1280px) / 2));
  transform: scaleX(-1);
}

/* Seen from the other side. */
.turned .shape {
  transform: scaleX(-1);
}

:is(.orbi, .cheer) .shape {
  right: max(var(--o-edge), calc((100vw - 1280px) / 2));
  bottom: -4px;
  left: auto;
  width: min(44vw, 640px);
}


@media (max-width: 860px) {
  .hero {
    --radius: 90vw;

    flex-direction: column;
    justify-content: space-between;
    min-height: calc(100svh - 72px);
  }

  .o-page {
    order: -1;
    padding-block: clamp(32px, 8svh, 72px) 48px;
  }

  .horizon .o-page {
    padding-bottom: 48px;
  }

  .hero h1 {
    font-size: clamp(52px, 17vw, 120px);
  }

  .quarter h1 {
    font-size: clamp(28px, 9vw, 72px);
  }

  .shape {
    position: static;
    flex: none;
    align-self: flex-start;
    margin-left: calc(100vw - var(--radius));
  }

  .whole {
    --radius: calc(50vw - var(--o-edge));
  }

  .whole .shape {
    margin-left: var(--o-edge);
  }

  .dome {
    --radius: 56vw;
  }

  .dome .shape {
    margin-left: 6vw;
  }

  .horizon .shape {
    width: 260vw;
    margin: 0 0 -76vw -80vw;
  }

  :is(.orbi, .cheer) .shape {
    align-self: flex-end;
    width: 74vw;
    margin: 0 var(--o-edge) -2px 0;
  }
}

/* A title alone, for a page that is a list. */
.hero.bare {
  min-height: 0;
}

.bare .o-page {
  padding-block: clamp(48px, 9vw, 136px) clamp(48px, 6vw, 88px);
}
</style>
