<script setup lang="ts">
import { MqReviewWindow } from '#components';
import { WINDOW_LABELS, WINDOW_SECTIONS, WINDOW_TABS } from '../../../tests/nuxt/fixtures/neutral';

const open = ref(true);
const tab = ref('text');
const index = ref(2);
const loading = ref(false);
const long = ref(false);
const place = (n: string, total: string) => `${n} / ${total}`;
const spoken = (n: string, total: string) => `case ${n} of ${total}`;
</script>

<template>
  <div class="flex flex-col gap-6">
    <h1 class="font-display text-xl font-medium">MqReviewWindow</h1>
    <PlaygroundState
      title="A decision window"
      note="Three header lines; the left pane's tabs, the right pane's numbered sections (1 and 3 fold, showing their digest); the action bar in the footer. On a phone it fills the screen, its footer at the screen's foot. The button before close opens the same view as a page. From lg the window holds the screen's height and each pane scrolls in its own frame, the context and the tab bar fixed: show the long case to see it."
    >
      <div class="flex flex-wrap gap-2">
        <UButton label="Open the window" @click="open = true" />
        <UButton
          :label="loading ? 'Show the item' : 'Show it loading'"
          color="neutral"
          variant="outline"
          @click="loading = !loading"
        />
        <UButton
          :label="long ? 'Show the short case' : 'Show the long case'"
          color="neutral"
          variant="outline"
          @click="long = !long"
        />
      </div>
      <PlaygroundReviewCase
        v-model:open="open"
        v-model:tab="tab"
        :long="long"
        :as="MqReviewWindow"
        title="A case"
        :loading="loading"
        :tabs="WINDOW_TABS"
        :sections="WINDOW_SECTIONS"
        v-bind="WINDOW_LABELS"
        :position="{ index, total: 1234 }"
        :has-previous="index > 0"
        has-next
        :position-label="place"
        :position-spoken-label="spoken"
        expand-label="Open as a page"
        @previous="index--"
        @next="index++"
        @expand="navigateTo('/mq-review-page')"
      />
    </PlaygroundState>
  </div>
</template>
