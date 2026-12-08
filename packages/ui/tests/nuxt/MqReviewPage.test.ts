import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { mountInApp } from './support/mount';
import MqReviewPage from '../../app/components/MqReviewPage.vue';
import { PAGE_BREADCRUMB, PAGE_LABELS, WINDOW_SECTIONS, WINDOW_TABS } from './fixtures/neutral';

// The view in a page: a breadcrumb above it, its title the page's heading, and a way back to
// the window in place of close. The view's own suite covers the layout it draws.
const base = {
  title: 'A case',
  tabs: WINDOW_TABS,
  sections: WINDOW_SECTIONS,
  breadcrumb: PAGE_BREADCRUMB,
  ...PAGE_LABELS,
  positionLabel: (n: string, total: string) => `${n} / ${total}`,
  positionSpokenLabel: (n: string, total: string) => `case ${n} of ${total}`,
};
const FILLED: Record<string, () => unknown> = {
  title: () => h('span', { 'data-testid': 'my-title' }, 'Case A'),
  subtitle: () => h('span', { 'data-testid': 'my-subtitle' }, 'Two items'),
  context: () => h('p', { 'data-testid': 'my-context' }, 'The problem'),
  'tab-text': () => h('p', { 'data-testid': 'tab-text' }, 'The text'),
  'tab-log': () => h('p', { 'data-testid': 'tab-log' }, 'The log'),
  'section-proposal': () => h('p', { 'data-testid': 'proposal' }, 'Two codes'),
  footer: () => h('button', { 'data-testid': 'my-act' }, 'Approve'),
};

const mount = (
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = FILLED,
) =>
  mountInApp(MqReviewPage, {
    props: { ...base, ...props },
    slots,
    attachTo: document.body,
  });
const $ = (selector: string) => document.body.querySelector(selector);
const $$ = (selector: string) => [...document.body.querySelectorAll(selector)];
const button = (label: string) => $(`button[aria-label="${label}"]`) as HTMLButtonElement | null;
// The way back to the window is named by its visible word.
const back = () =>
  ($$('button') as HTMLButtonElement[]).find((b) => b.textContent?.trim() === 'Back to the window') ?? null;

describe('MqReviewPage', () => {
  it('leads with a breadcrumb named by its label, links up to the current page', async () => {
    await mount();
    const nav = $('nav[aria-label="Where you are"]')!;
    expect(nav).not.toBeNull();
    const items = [...nav.querySelectorAll('li:not([role="presentation"])')];
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Items', 'A1']);
    expect(items[0]!.querySelector('a')?.getAttribute('href')).toBe('/items');
    expect(items[1]!.querySelector('a')).toBeNull();
    expect(items[1]!.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('A1');
  });

  it('draws the breadcrumb in the frame, above the title and outside the heading, the current item in mono', async () => {
    await mount();
    const nav = $('nav[aria-label="Where you are"]')!;
    const heading = $('[data-testid="header-title"] h1')!;
    expect($('[data-testid="review-page"]')!.contains(nav)).toBe(true);
    expect($('[data-testid="header-title"]')!.contains(nav)).toBe(true);
    expect(heading.contains(nav)).toBe(false);
    expect(nav.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(nav.querySelector('[aria-current="page"] .font-mono')).not.toBeNull();
  });

  it('is a page, not a dialog: its title is the one h1', async () => {
    await mount();
    expect($('[role="dialog"]')).toBeNull();
    expect($$('h1')).toHaveLength(1);
    expect($('[data-testid="header-title"] h1 [data-testid="my-title"]')).not.toBeNull();
  });

  it('offers the way back to the window after the queue, given its label, and keeps no close', async () => {
    const wrapper = await mount();
    const way = back()!;
    expect($('[data-testid="header-title"]')!.contains(way)).toBe(true);
    expect(button('Next')!.compareDocumentPosition(way) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(button('Close')).toBeNull();
    way.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('collapse')).toHaveLength(1);
  });

  it('offers no way back to the window without its label', async () => {
    await mount({ collapseLabel: undefined });
    expect(back()).toBeNull();
  });

  it('shows the way back as its icon and its word, the word its name', async () => {
    await mount();
    const way = back()!;
    expect(way.querySelector('[class*="lucide:minimize-2"]')).not.toBeNull();
    expect(way.hasAttribute('aria-label')).toBe(false);
  });

  it('draws the view’s slots in its header and panes', async () => {
    await mount({ tab: 'text' });
    expect($('[data-testid="header-subtitle"] [data-testid="my-subtitle"]')).not.toBeNull();
    const [left, right] = [...$('[data-testid="window-panes"]')!.children];
    expect(left!.querySelector('[data-testid="my-context"]')).not.toBeNull();
    expect(left!.querySelector('[data-testid="tab-text"]')).not.toBeNull();
    expect(right!.querySelector('[data-testid="proposal"]')).not.toBeNull();
    expect($('[data-testid="view-footer"] [data-testid="my-act"]')).not.toBeNull();
  });

  it('shows the chosen tab, the tab a model', async () => {
    const wrapper = await mount({ tab: 'text' });
    $$('[role="tab"]')[1]!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:tab')?.at(-1)).toEqual(['log']);
    await wrapper.setProps({ tab: 'log' });
    expect($('[data-testid="tab-log"]')).not.toBeNull();
  });

  it('asks for the previous and the next item', async () => {
    const wrapper = await mount({ hasPrevious: true, hasNext: true });
    button('Previous')!.click();
    button('Next')!.click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('previous')).toHaveLength(1);
    expect(wrapper.emitted('next')).toHaveLength(1);
  });

  it('while loading: the breadcrumb, the title read out, no panes and no footer', async () => {
    await mount({ loading: true });
    expect($('nav[aria-label="Where you are"]')).not.toBeNull();
    expect($('h1')?.textContent?.trim()).toBe('A case');
    expect($('[data-testid="window-panes"]')).toBeNull();
    expect($('[data-testid="my-act"]')).toBeNull();
  });

  it('takes its container’s height from lg, flows with the document below, framed without a shadow', async () => {
    await mount();
    const frame = $('[data-testid="review-page"]')!;
    expect([...frame.classList]).toEqual(
      expect.arrayContaining(['flex', 'flex-col', 'lg:flex-1', 'lg:min-h-0', 'lg:overflow-hidden']),
    );
    // Below lg nothing caps the height or hides the overflow.
    expect([...frame.classList].filter((name) => /^(?:h-|max-h-|overflow-|flex-1$|min-h-0$)/.test(name))).toEqual([]);
    expect([...frame.classList].some((name) => name.startsWith('shadow'))).toBe(false);
    expect(frame.contains($('[data-testid="view-header"]'))).toBe(true);
  });

  it('draws the screen’s own header buttons after its way back', async () => {
    await mount(
      {},
      { ...FILLED, 'header-trailing': () => h('button', { 'aria-label': 'Print' }) },
    );
    const print = button('Print')!;
    expect($('[data-testid="header-title"]')!.contains(print)).toBe(true);
    expect(
      back()!.compareDocumentPosition(print) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

// A screen fills some slots only once its data is read: the page passes each one on as it
// comes, and drops it as it goes.
describe('MqReviewPage with slots that come and go', () => {
  const later = ref(false);
  const tabKeys = ref<string[]>([]);
  const Screen = defineComponent({
    render: () =>
      h(MqReviewPage, { ...base, tab: 'text' }, {
        title: () => h('span', 'Case A'),
        ...(later.value
          ? {
              badges: () => h('span', { 'data-testid': 'late-badge' }, 'Badge'),
              'section-proposal': () => h('p', { 'data-testid': 'late-section' }, 'Two codes'),
              footer: () => h('button', { 'data-testid': 'late-act' }, 'Approve'),
            }
          : {}),
        ...Object.fromEntries(
          tabKeys.value.map((key) => [
            `tab-${key}`,
            () => h('p', { 'data-testid': `late-tab-${key}` }, key),
          ]),
        ),
      }),
  });

  afterEach(() => {
    later.value = false;
    tabKeys.value = [];
  });

  it('passes on the slots filled after its first render', async () => {
    await mountInApp(Screen, { attachTo: document.body });
    expect($('[data-testid="late-act"]')).toBeNull();
    later.value = true;
    tabKeys.value = ['text'];
    await flushPromises();
    expect($('[data-testid="late-badge"]')).not.toBeNull();
    expect($('[data-testid="late-section"]')).not.toBeNull();
    expect($('[data-testid="late-act"]')).not.toBeNull();
    expect($('[data-testid="late-tab-text"]')).not.toBeNull();
  });

  it('drops the slots the screen no longer fills', async () => {
    later.value = true;
    await mountInApp(Screen, { attachTo: document.body });
    expect($('[data-testid="late-act"]')).not.toBeNull();
    later.value = false;
    await flushPromises();
    expect($('[data-testid="late-act"]')).toBeNull();
    expect($('[data-testid="view-footer"]')).toBeNull();
    expect($('[data-testid="late-section"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Proposal');
  });
});
