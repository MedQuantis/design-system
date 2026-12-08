<script setup lang="ts">
import { MqReviewView } from '#components';
import { WINDOW_LABELS, WINDOW_SECTIONS, WINDOW_TABS } from '../../../tests/nuxt/fixtures/neutral';

const tab = ref('text');
const index = ref(2);
const loading = ref(false);
const long = ref(false);
const place = (n: string, total: string) => `${n} / ${total}`;
const spoken = (n: string, total: string) => `case ${n} of ${total}`;
const { closeLabel: _close, ...labels } = WINDOW_LABELS;
</script>

<template>
  <div class="flex flex-col gap-6">
    <p class="font-display text-xl font-medium">MqReviewView</p>
    <PlaygroundState
      title="A decision view in a page"
      note="The window's header, panes and footer without the modal, in a frame of fixed height as a page below its app bar would give it. Its title is the page's h1. The container's own button sits after the queue. From lg each pane scrolls in its own frame, the context and the tab bar fixed: show the long case to see it."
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
        class="bg-default flex h-[40rem] flex-col overflow-hidden rounded-overlay border border-(--mq-border-light)"
      >
        <PlaygroundReviewCase
          v-model:tab="tab"
          :long="long"
          :as="MqReviewView"
          title="A case"
          :loading="loading"
          :tabs="WINDOW_TABS"
          :sections="WINDOW_SECTIONS"
          v-bind="labels"
          :position="{ index, total: 1234 }"
          :has-previous="index > 0"
          has-next
          :position-label="place"
          :position-spoken-label="spoken"
          @previous="index--"
          @next="index++"
        >
          <template #header-trailing>
            <UButton
              icon="i-lucide-minimize-2"
              color="neutral"
              variant="ghost"
              square
              aria-label="Back to the window"
              to="/mq-review-window"
            />
          </template>
        </PlaygroundReviewCase>
      </div>
    </PlaygroundState>
  </div>
</template>
