<script setup lang="ts">
import type { Component } from 'vue';
import { formatCount } from '../utils/format';

// A review view: one item read and decided, whose header reads in three lines (the title with
// the queue's navigation, the screen's controls and the container's own buttons; a subtitle;
// the badges facing the stepper, which drops under them short of room), and whose body holds
// two panes stacking below lg: the context and tabs (the screen's controls at their right) on
// the left, a banner and numbered sections on the right (an untitled one its content alone), a
// foldable section a native details showing its digest once folded; the footer last. It takes
// its container's height: a column whose header and footer keep their size while, side by
// side, each pane scrolls in its own frame, the left one below its context and tab bar, so
// neither leaves view as the screen's content grows. Below lg the body scrolls as one. The
// container (MqReviewWindow, or a page) frames it; the screen fills every slot and owns every
// request.
export interface MqWindowTab {
  key: string;
  label: string;
}
export interface MqWindowSection {
  key: string;
  /** Without one, the section is its slot alone, unnumbered: its content names itself. */
  title?: string;
  /** A native details, open by default, showing the slot digest-<key> once folded. */
  foldable?: boolean;
}
/** The item's place in the list behind the view, counted from 0. */
export interface MqQueuePosition {
  index: number;
  total: number;
}

// loading: the item is not read yet. position null: the item is not in the list behind the
// view; undefined: the list is not read yet. A container declares these props as its own and
// passes them on, so it never copies them.
export interface MqReviewViewProps {
  title: string;
  loading?: boolean;
  tabs?: readonly MqWindowTab[];
  sections?: readonly MqWindowSection[];
  hasPrevious?: boolean;
  hasNext?: boolean;
  position?: MqQueuePosition | null;
  queueLabel: string;
  previousLabel: string;
  nextLabel: string;
  notListedLabel: string;
  sectionsLabel: string;
  /** « n / total », shown; and its spoken form, for screen readers. */
  positionLabel: (index: string, total: string) => string;
  positionSpokenLabel: (index: string, total: string) => string;
  /**
   * The element that holds the title: a page's heading by default; a container that names
   * itself by the title passes its own (a dialog passes its DialogTitle).
   */
  titleAs?: string | Component;
}
const props = withDefaults(
  defineProps<MqReviewViewProps>(),
  {
    loading: false,
    tabs: () => [],
    sections: () => [],
    hasPrevious: false,
    hasNext: false,
    position: undefined,
    titleAs: 'h1',
  },
);
const tab = defineModel<string>('tab', { default: '' });
const emit = defineEmits<{ previous: []; next: [] }>();
const slots = useSlots();

const place = computed(() =>
  props.position
    ? ([formatCount(props.position.index + 1), formatCount(props.position.total)] as const)
    : null,
);
const tabItems = computed(() => props.tabs.map((t) => ({ label: t.label, value: t.key })));
// The sections whose slot the screen fills, numbered in that order.
// A function, not a computed: slots are not reactive, so the render reads them afresh.
const shownSections = (): MqWindowSection[] =>
  props.sections.filter((section) => slots[`section-${section.key}`] !== undefined);
// A titled section's number, counting the titled sections shown before it.
const numberOf = (index: number): number =>
  shownSections()
    .slice(0, index + 1)
    .filter((section) => section.title).length;
const folded = ref(new Set<string>());
function onToggle(key: string, event: Event): void {
  const isOpen = (event.target as HTMLDetailsElement).open;
  if (isOpen !== folded.value.has(key)) return;
  const next = new Set(folded.value);
  if (isOpen) next.delete(key);
  else next.add(key);
  folded.value = next;
}
</script>

<template>
  <!-- The header, body and footer keep a modal's paddings and hairlines, so the view reads the
       same in a window and in a page. -->
  <div class="divide-default flex min-h-0 flex-1 flex-col divide-y">
    <div
      class="flex min-h-(--ui-header-height) shrink-0 items-center gap-1.5 p-4 sm:px-6"
      data-testid="view-header"
    >
      <!-- Three lines: the title and the navigation; the subtitle; the badges facing the
           stepper, which drops under them short of room and stacks on a phone. -->
      <div class="flex w-full min-w-0 flex-col gap-2">
        <div class="flex items-start justify-between gap-4" data-testid="header-title">
          <!-- The container's eyebrow above the title and outside its heading (a page's
               breadcrumb), loading or not. While loading, the title prop is read out beside the
               skeleton, so the heading keeps its name. -->
          <div class="flex min-w-0 flex-col gap-1">
            <slot name="eyebrow" />
            <component :is="titleAs" class="min-w-0">
              <template v-if="loading">
                <USkeleton class="h-8 w-72" />
                <span class="sr-only">{{ title }}</span>
              </template>
              <slot v-else name="title" />
            </component>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <!-- The screen's own header controls, before the queue. -->
            <div
              v-if="slots.controls"
              class="me-2 flex items-center gap-2"
              data-testid="header-controls"
            >
              <slot name="controls" />
            </div>
            <!-- Spaced so a focus ring (3px at a 2px offset) stays clear of the count. -->
            <div role="group" :aria-label="queueLabel" class="flex items-center gap-2">
              <UButton
                icon="i-lucide-chevron-left"
                color="neutral"
                variant="ghost"
                square
                :aria-label="previousLabel"
                :disabled="!hasPrevious"
                @click="emit('previous')"
              />
              <span
                v-if="position !== undefined"
                class="text-text-tertiary font-mono text-xs whitespace-nowrap"
                data-testid="queue-position"
              >
                <template v-if="place">
                  <span aria-hidden="true">{{ positionLabel(...place) }}</span>
                  <span class="sr-only">{{ positionSpokenLabel(...place) }}</span>
                </template>
                <template v-else>{{ notListedLabel }}</template>
              </span>
              <UButton
                icon="i-lucide-chevron-right"
                color="neutral"
                variant="ghost"
                square
                :aria-label="nextLabel"
                :disabled="!hasNext"
                @click="emit('next')"
              />
            </div>
            <!-- The container's own buttons, after the queue: a window's close, a page's way
                 back to the window. -->
            <slot name="header-trailing" />
          </div>
        </div>
        <template v-if="!loading">
          <div data-testid="header-subtitle">
            <slot name="subtitle" />
          </div>
          <!-- From xl up three columns: the badges, the stepper centred on the header, an empty
               column as wide as the badges'; below, the stepper drops under the badges. -->
          <div
            class="flex flex-col gap-3 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:items-end xl:gap-x-6"
            data-testid="header-badges"
          >
            <span class="flex min-w-0 flex-wrap items-center gap-2 xl:self-center">
              <slot name="badges" />
            </span>
            <!-- The middle step's disc falls on the header's midpoint, over the panes' divider:
                 the 40rem stepper of three equal slots shifted by half its width less its
                 middle disc's centre (40rem / 3 + 0.6875rem). -->
            <div
              class="min-w-0 xl:col-start-2 xl:inline-flex xl:translate-x-[calc(20rem-40rem/3-0.6875rem)] xl:justify-self-center"
              data-testid="header-steps"
            >
              <slot name="stepper" />
            </div>
          </div>
        </template>
      </div>
    </div>
    <!-- Below lg the body scrolls as one; from lg it stays still and each pane scrolls. -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6 lg:min-h-0 lg:overflow-hidden">
      <div v-if="loading" class="flex flex-col gap-3" data-testid="modal-loading">
        <USkeleton class="h-24 w-full" />
        <USkeleton class="h-64 w-full" />
      </div>
      <!-- A light rule parts the panes: in the middle side by side, under the left pane once
           they stack. Side by side each pane scrolls in its frame; a frame reaches 0.375rem past
           its content so a focus ring at its edge is not cut. -->
      <div
        v-else
        class="grid gap-6 lg:h-full lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:gap-0"
        data-testid="window-panes"
      >
        <div
          class="flex min-w-0 flex-col gap-4 border-b border-(--mq-border-light) pb-6 lg:min-h-0 lg:border-e lg:border-b-0 lg:pe-6 lg:pb-0"
        >
          <div class="flex shrink-0 flex-col gap-4" data-testid="pane-context">
            <slot name="context" />
          </div>
          <!-- The screen's controls sit over the tab bar's right end, beside the tab list rather
               than in it, since a tab list holds tabs only. -->
          <div v-if="tabItems.length" class="relative shrink-0">
            <UTabs v-model="tab" :items="tabItems" :content="false" variant="link" />
            <div
              v-if="slots['tabs-trailing']"
              class="absolute inset-y-0 end-0 flex items-center ps-2"
              data-testid="tabs-trailing"
            >
              <slot name="tabs-trailing" />
            </div>
          </div>
          <div
            class="min-w-0 lg:-m-1.5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:p-1.5"
            data-testid="pane-tab-frame"
          >
            <slot :name="`tab-${tab}`" />
          </div>
        </div>
        <div
          class="flex min-w-0 flex-col gap-4 lg:-my-1.5 lg:-me-1.5 lg:min-h-0 lg:overflow-y-auto lg:py-1.5 lg:ps-6 lg:pe-1.5"
          data-testid="pane-side"
        >
          <slot name="banner" />
          <ol class="flex flex-col gap-4" :aria-label="sectionsLabel">
            <li
              v-for="(section, index) in shownSections()"
              :key="section.key"
              class="flex min-w-0 flex-col gap-2"
            >
              <div v-if="!section.title" class="flex min-w-0 flex-col gap-3">
                <slot :name="`section-${section.key}`" />
              </div>
              <details
                v-else-if="section.foldable"
                :open="!folded.has(section.key)"
                class="flex min-w-0 flex-col gap-2"
                @toggle="onToggle(section.key, $event)"
              >
                <summary
                  class="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 [&::-webkit-details-marker]:hidden"
                >
                  <h3 class="font-display flex items-center gap-2 font-medium">
                    <span
                      aria-hidden="true"
                      class="bg-(--mq-accent) text-on-accent inline-grid size-5.5 shrink-0 place-items-center rounded-full text-xs"
                      >{{ numberOf(index) }}</span
                    >
                    {{ section.title }}
                  </h3>
                  <span
                    v-if="folded.has(section.key)"
                    class="text-text-secondary min-w-0 font-mono text-xs"
                    data-testid="section-digest"
                  >
                    <slot :name="`digest-${section.key}`" />
                  </span>
                  <UIcon
                    name="i-lucide-chevron-down"
                    class="text-text-tertiary ms-auto size-4 shrink-0 transition-transform"
                    :class="folded.has(section.key) ? '-rotate-90' : ''"
                    aria-hidden="true"
                  />
                </summary>
                <div class="flex min-w-0 flex-col gap-3 pt-2 sm:ps-7.5">
                  <slot :name="`section-${section.key}`" />
                </div>
              </details>
              <template v-else>
                <h3 class="font-display flex items-center gap-2 font-medium">
                  <span
                    aria-hidden="true"
                    class="bg-(--mq-accent) text-on-accent inline-grid size-5.5 shrink-0 place-items-center rounded-full text-xs"
                    >{{ numberOf(index) }}</span
                  >
                  {{ section.title }}
                </h3>
                <div class="flex min-w-0 flex-col gap-3 sm:ps-7.5">
                  <slot :name="`section-${section.key}`" />
                </div>
              </template>
            </li>
          </ol>
        </div>
      </div>
    </div>
    <div
      v-if="!loading && slots.footer"
      class="flex shrink-0 items-center gap-1.5 p-4 sm:px-6"
      data-testid="view-footer"
    >
      <div class="flex w-full justify-end">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
