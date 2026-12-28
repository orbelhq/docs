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
/* The height leaves the start of the page in view. The shapes follow that height, never the width of a large screen. */
.hero {
  --height: clamp(480px, 68svh, 640px);
  --radius: min(calc(var(--height) * 0.92), 46vw);
  --side: max(0px, calc(50vw - 720px)); /* what a large screen adds on each side */

  position: relative;
  margin-top: -1px; /* no thin line under the header when the browser zooms */
  display: flex;
  align-items: center;
  overflow: clip;
  min-height: var(--height);
}

.shape {
  position: absolute;
  right: calc(var(--side) - var(--radius));
  bottom: -1px; /* no thin line under the shape */
  width: calc(2 * var(--radius));
}

.o-page {
  position: relative;
  width: 100%;
  padding-block: 24px 72px;
}

.hero h1 {
  font-size: var(--t-7);
  letter-spacing: -0.04em;
  line-height: 1;
}

.quarter h1 {
  font-size: clamp(34px, 4.9vw, 70px);
  line-height: 1.04;
  white-space: nowrap;
}

.lead {
  max-width: 34ch;
  text-wrap: balance;
  margin-top: 24px;
  color: var(--vp-c-text-2);
  font-size: var(--t-3);
  letter-spacing: -0.012em;
  line-height: 1.4;
}

.quarter .lead {
  max-width: 38ch;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 32px;
}

/* The whole shell, a little cut by the edge. */
.dome {
  --radius: min(calc(var(--height) * 0.72), 30vw);
}

.dome .shape {
  right: calc(var(--side) - 0.2 * var(--radius));
}

/* So large that only its top rises, like the ground seen from the sky. */
.horizon .shape {
  top: 70%;
  right: auto;
  bottom: auto;
  left: 50%;
  width: min(124vw, 1900px);
  transform: translateX(-50%);
}

.horizon .o-page {
  padding-bottom: calc(var(--height) * 0.3 + 24px);
}

/* The whole shell, on the ground of the page. */
.whole {
  --radius: min(calc(var(--height) * 0.62), 24vw);
}

.whole .shape,
:is(.orbi, .cheer) .shape {
  right: max(var(--o-edge), calc((100vw - 1280px) / 2));
}

/* Seen from the other side. */
:is(.whole, .turned) .shape {
  transform: scaleX(-1);
}

:is(.orbi, .cheer) .shape {
  bottom: -4px;
  width: min(42vw, 540px);
}

@media (max-width: 860px) {
  .hero {
    --radius: 74vw;
    --side: 0px;

    flex-direction: column;
    align-items: stretch;
    min-height: 0;
  }

  .o-page {
    order: -1;
    padding-block: 40px 56px;
  }

  .horizon .o-page {
    padding-bottom: 56px;
  }

  .hero h1 {
    font-size: clamp(44px, 13.5vw, 88px);
  }

  .quarter h1 {
    font-size: clamp(28px, 8.8vw, 64px);
  }

  .hero .shape {
    position: static;
    flex: none;
    margin-bottom: -1px;
    align-self: flex-end;
    margin-right: calc(-1 * var(--radius));
  }

  .whole {
    --radius: calc(50vw - var(--o-edge));
  }

  .whole .shape {
    margin-right: var(--o-edge);
  }

  .dome {
    --radius: 50vw;
  }

  .dome .shape {
    margin-right: -12vw;
  }

  .horizon .shape {
    align-self: center;
    width: 200vw;
    margin: 0 0 -68vw;
    transform: none;
  }

  :is(.orbi, .cheer) .shape {
    width: 66vw;
    margin: 0 var(--o-edge) -2px 0;
  }
}

/* A title alone, for a page that is a list. */
.hero.bare {
  min-height: 0;
}

.bare .o-page {
  padding-block: clamp(32px, 5vw, 72px) clamp(48px, 5vw, 72px);
}
</style>
