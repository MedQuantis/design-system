<script setup lang="ts">
import { DialogTitle } from 'reka-ui';
import MqReviewView, {
  type MqQueuePosition,
  type MqReviewViewProps,
  type MqWindowSection,
  type MqWindowTab,
} from './MqReviewView.vue';

// The window keeps its public types for the screens that import them from it.
export type { MqQueuePosition, MqWindowSection, MqWindowTab };

// A decision window: MqReviewView in a modal. Side by side, the window holds the screen's
// height, so each of the view's panes scrolls in its own frame. It fills the screen on a phone,
// so the footer stays at the screen's foot. The screen's own header buttons sit after the
// queue, then the window's: given its label, a button that asks the screen to show the same
// item in a page, then close.
const props = defineProps<
  Omit<MqReviewViewProps, 'titleAs'> & {
    closeLabel: string;
    /** Without it, the window offers no way to the page. */
    expandLabel?: string;
  }
>();
const open = defineModel<boolean>('open', { default: false });
const tab = defineModel<string>('tab', { default: '' });
const emit = defineEmits<{ previous: []; next: []; close: []; expand: [] }>();
const slots = useSlots();

// The view's own props, read from the view, so one added there reaches the window with no
// change here. The title element is the window's, the tab its model. An optional prop left out
// stays undefined, and the view takes its default.
const LENT = Object.keys((MqReviewView as unknown as { props: object }).props).filter(
  (name) => !['titleAs', 'tab', 'tabModifiers'].includes(name),
);
const view = computed(() =>
  Object.fromEntries(LENT.map((name) => [name, props[name as keyof typeof props]])) as Omit<
    MqReviewViewProps,
    'titleAs'
  >,
);
// The view's own slots, passed through; header-trailing is drawn before the window's buttons.
// A function, not a computed: slots are not reactive, so the render reads them afresh and a slot
// the screen fills or drops after the first render is passed on or dropped with it.
const passed = (): string[] => Object.keys(slots).filter((name) => name !== 'header-trailing');

// The phone layout is chosen in the browser: below 768px the window fills the screen.
const PHONE = '(max-width: 767.98px)';
const phone = ref(false);
let media: MediaQueryList | undefined;
const onMedia = (event: MediaQueryListEvent): void => {
  phone.value = event.matches;
};
onMounted(() => {
  if (typeof window.matchMedia !== 'function') return;
  media = window.matchMedia(PHONE);
  phone.value = media.matches;
  media.addEventListener('change', onMedia);
});
onBeforeUnmount(() => media?.removeEventListener('change', onMedia));

function close(): void {
  open.value = false;
  emit('close');
}
</script>

<template>
  <!-- The view fills the whole dialog from the modal's header slot: that slot replaces Nuxt UI's
       own title, and the title prop keeps it from adding a hidden one, so the view's visible
       title, in DialogTitle, names the dialog. The header's paddings go to the view's regions. -->
  <UModal
    v-model:open="open"
    :close="false"
    :fullscreen="phone"
    :ui="{
      content: 'sm:max-w-[82.5rem] lg:h-[calc(100dvh-4rem)]',
      header: 'min-h-0 flex-1 flex-col items-stretch gap-0 overflow-hidden p-0 sm:px-0',
    }"
    :title="title"
  >
    <template #header>
      <MqReviewView
        v-bind="view"
        v-model:tab="tab"
        :title-as="DialogTitle"
        data-testid="review-window"
        :data-fullscreen="phone ? 'true' : 'false'"
        @previous="emit('previous')"
        @next="emit('next')"
      >
        <template v-for="name in passed()" :key="name" #[name]="scope">
          <slot :name="name" v-bind="scope ?? {}" />
        </template>
        <template #header-trailing>
          <slot name="header-trailing" />
          <UButton
            v-if="expandLabel"
            icon="i-lucide-maximize-2"
            color="neutral"
            variant="ghost"
            square
            :aria-label="expandLabel"
            @click="emit('expand')"
          />
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            square
            :aria-label="closeLabel"
            @click="close"
          />
        </template>
      </MqReviewView>
    </template>
  </UModal>
</template>
