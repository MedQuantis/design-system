<script setup lang="ts">
import MqReviewView, { type MqReviewViewProps } from './MqReviewView.vue';

/** A step of the trail above the title; the last one is the page itself, without a link. */
export interface MqBreadcrumbItem {
  label: string;
  to?: string;
}

// A review page: MqReviewView in the page flow, the same item a MqReviewWindow shows, a
// breadcrumb above its title. The page takes the height its container gives it: a parent of
// definite height (the app shell's main area below its app bar, as a flex column whose child
// takes flex-1 min-h-0, or a fixed height). From lg the header and footer keep their place and
// each pane scrolls in its own frame, as in the window; below lg nothing holds the scroll and
// the page flows with the document. Its title is the page's heading. Given its label, a button
// after the queue, its icon and its word, asks the screen to show the same item in its window
// again; the screen's own header buttons follow it.
const props = defineProps<
  Omit<MqReviewViewProps, 'titleAs'> & {
    breadcrumb: readonly MqBreadcrumbItem[];
    breadcrumbLabel: string;
    /** Without it, the page offers no way back to the window. */
    collapseLabel?: string;
  }
>();
const tab = defineModel<string>('tab', { default: '' });
const emit = defineEmits<{ previous: []; next: []; collapse: [] }>();
const slots = useSlots();

// The last step is the current page: marked active, so it carries aria-current.
const trail = computed(() =>
  props.breadcrumb.map((item, index) =>
    index === props.breadcrumb.length - 1 ? { ...item, active: true } : { ...item },
  ),
);
// The view's own props, read from the view, so one added there reaches the page with no change
// here. The title element stays the view's heading, the tab is the page's model. An optional
// prop left out stays undefined, and the view takes its default.
const LENT = Object.keys((MqReviewView as unknown as { props: object }).props).filter(
  (name) => !['titleAs', 'tab', 'tabModifiers'].includes(name),
);
const view = computed(() =>
  Object.fromEntries(LENT.map((name) => [name, props[name as keyof typeof props]])) as Omit<
    MqReviewViewProps,
    'titleAs'
  >,
);
// The view's own slots, passed through; header-trailing is drawn after the way back.
// A function, not a computed: slots are not reactive, so the render reads them afresh and a slot
// the screen fills or drops after the first render is passed on or dropped with it.
const passed = (): string[] => Object.keys(slots).filter((name) => name !== 'header-trailing');
</script>

<template>
  <!-- A page's frame: the surface and a hairline, no shadow and no overlay. -->
  <div
    class="flex flex-col rounded-overlay border border-(--mq-border-light) bg-(--mq-surface) lg:min-h-0 lg:flex-1 lg:overflow-hidden"
    data-testid="review-page"
  >
    <MqReviewView v-bind="view" v-model:tab="tab" @previous="emit('previous')" @next="emit('next')">
      <template v-for="name in passed()" :key="name" #[name]="scope">
        <slot :name="name" v-bind="scope ?? {}" />
      </template>
      <!-- Nuxt UI names its nav in English; the screen's label replaces that name. The steps
           read at the note size, muted, the current one in mono and ink. -->
      <template #eyebrow>
        <UBreadcrumb
          :items="trail"
          :aria-label="breadcrumbLabel"
          :ui="{
            list: 'gap-2',
            link: 'text-(length:--mq-font-size-note) font-normal text-text-secondary',
            separatorIcon: 'size-3.5 text-text-tertiary',
          }"
        >
          <template #item-label="{ item, active }">
            <span :class="active ? 'text-text font-mono' : ''">{{ item.label }}</span>
          </template>
        </UBreadcrumb>
      </template>
      <!-- The way back to the window, then the screen's own buttons. -->
      <template #header-trailing>
        <UButton
          v-if="collapseLabel"
          icon="i-lucide-minimize-2"
          :label="collapseLabel"
          color="neutral"
          variant="ghost"
          size="sm"
          @click="emit('collapse')"
        />
        <slot name="header-trailing" />
      </template>
    </MqReviewView>
  </div>
</template>
