<script setup lang="ts">
import type { Component } from 'vue';
import { ACTS, STEP_SHAPES } from '../../../tests/nuxt/fixtures/neutral';

// One fictitious case in a review container (the window, the view or the page): the same slots
// in each, so the three pages show the same item. The container's props, models and events
// pass through; a page's own slots (the view page's header button) are drawn after these.
defineOptions({ inheritAttrs: false });
defineProps<{
  as: Component;
  /** Enough lines to overflow both panes, so each scrolls in its own frame from lg. */
  long?: boolean;
}>();
const slots = useSlots();

const lines = (count: number) => Array.from({ length: count }, (_, n) => n + 1);
const acts = ACTS.map((act) => (act.key === 'save' ? { ...act, pinned: true } : act));
</script>

<template>
  <component :is="as" v-bind="$attrs">
    <template #title>
      <span class="font-display text-xl font-medium">A1 · Case A, a first request</span>
    </template>
    <template #subtitle>
      <span class="text-sm"><b class="font-medium">Item One</b> · ten pages</span>
    </template>
    <template #badges>
      <UBadge label="Opened 01.11.2026" color="neutral" variant="outline" size="sm" />
    </template>
    <template #stepper>
      <MqStepper :steps="STEP_SHAPES.underWay" label="Approval" />
    </template>
    <template #context>
      <UCard variant="soft">
        <p class="text-sm">Two codes disagree on this text.</p>
      </UCard>
    </template>
    <template #tab-text>
      <p class="text-sm">The text of the case.</p>
      <template v-if="long">
        <p v-for="n in lines(40)" :key="n" class="text-sm">Line {{ n }} of the text.</p>
      </template>
    </template>
    <template #tab-log><p class="text-sm">Three entries of its log.</p></template>
    <template #section-proposal><p class="text-sm">Two codes in play.</p></template>
    <template #digest-proposal>A1 · B2</template>
    <template #section-decision>
      <p class="text-sm">The decision's form.</p>
      <template v-if="long">
        <p v-for="n in lines(40)" :key="n" class="text-sm">Field {{ n }} of the form.</p>
      </template>
    </template>
    <template #section-change><p class="text-sm">Today and after.</p></template>
    <template #digest-change>after: B2</template>
    <template #footer>
      <MqActionBar :actions="acts" more-label="Other acts" />
    </template>
    <template v-for="(_, name) in slots" :key="name" #[name]="scope">
      <slot :name="name" v-bind="scope ?? {}" />
    </template>
  </component>
</template>
