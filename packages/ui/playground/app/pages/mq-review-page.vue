<script setup lang="ts">
import { MqReviewPage } from '#components';
import {
  PAGE_BREADCRUMB,
  PAGE_LABELS,
  WINDOW_SECTIONS,
  WINDOW_TABS,
} from '../../../tests/nuxt/fixtures/neutral';

const tab = ref('text');
const index = ref(2);
const loading = ref(false);
const long = ref(false);
const place = (n: string, total: string) => `${n} / ${total}`;
const spoken = (n: string, total: string) => `case ${n} of ${total}`;
// The trail's link leads to the playground's list of components.
const trail = PAGE_BREADCRUMB.map((item) => (item.to ? { ...item, to: '/' } : item));
</script>

<template>
  <div class="flex flex-col gap-6">
    <p class="font-display text-xl font-medium">MqReviewPage</p>
    <PlaygroundState
      title="A decision page"
      note="The window's view in the page flow, a breadcrumb above its title, in a frame that stands for an app shell: an app bar, then a main area of fixed height. Its title is the page's h1; the button after the queue, its icon and its word, opens the same item in the window again. From lg each pane scrolls in its own frame, the context and the tab bar fixed: show the long case to see it. Below lg the page flows and the main area scrolls."
    >
      <div class="flex flex-wrap gap-2">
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
      <div
        class="flex h-[44rem] flex-col overflow-hidden rounded-overlay border border-(--mq-border-light)"
        data-testid="app-shell"
      >
        <div class="flex h-12 shrink-0 items-center border-b border-(--mq-border-light) px-4 text-sm">
          App bar
        </div>
        <div class="bg-bg flex min-h-0 flex-1 flex-col overflow-y-auto p-4" data-testid="app-main">
          <PlaygroundReviewCase
            v-model:tab="tab"
            :long="long"
            :as="MqReviewPage"
            title="A case"
            :loading="loading"
            :tabs="WINDOW_TABS"
            :sections="WINDOW_SECTIONS"
            :breadcrumb="trail"
            v-bind="PAGE_LABELS"
            :position="{ index, total: 1234 }"
            :has-previous="index > 0"
            has-next
            :position-label="place"
            :position-spoken-label="spoken"
            @previous="index--"
            @next="index++"
            @collapse="navigateTo('/mq-review-window')"
          />
        </div>
      </div>
    </PlaygroundState>
  </div>
</template>
