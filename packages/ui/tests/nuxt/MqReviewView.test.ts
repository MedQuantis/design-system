import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { mountInApp } from './support/mount';
import MqReviewPage from '../../app/components/MqReviewPage.vue';
import MqReviewView from '../../app/components/MqReviewView.vue';
import MqReviewWindow from '../../app/components/MqReviewWindow.vue';
import { WINDOW_LABELS, WINDOW_SECTIONS, WINDOW_TABS } from './fixtures/neutral';

// The view alone, outside any modal: what a page container renders. The window's own suite
// covers the layout it shares with the view; this one covers what the view owes a page.
const { closeLabel: _close, ...VIEW_LABELS } = WINDOW_LABELS;
const base = {
  title: 'A case',
  tabs: WINDOW_TABS,
  sections: WINDOW_SECTIONS,
  ...VIEW_LABELS,
  positionLabel: (n: string, total: string) => `${n} / ${total}`,
  positionSpokenLabel: (n: string, total: string) => `case ${n} of ${total}`,
};
const FILLED: Record<string, () => unknown> = {
  title: () => h('span', { 'data-testid': 'my-title' }, 'Case A'),
  subtitle: () => h('span', { 'data-testid': 'my-subtitle' }, 'Two items'),
  badges: () => h('span', { 'data-testid': 'my-badge' }, 'Badge'),
  stepper: () => h('span', { 'data-testid': 'my-stepper' }, 'Steps'),
  context: () => h('p', { 'data-testid': 'my-context' }, 'The problem'),
  'tab-text': () => h('p', { 'data-testid': 'tab-text' }, 'The text'),
  'tab-log': () => h('p', { 'data-testid': 'tab-log' }, 'The log'),
  banner: () => h('p', { 'data-testid': 'my-banner' }, 'Heads up'),
  'section-proposal': () => h('p', { 'data-testid': 'proposal' }, 'Two codes'),
  'section-decision': () => h('p', { 'data-testid': 'decision' }, 'A form'),
  'section-change': () => h('p', { 'data-testid': 'change' }, 'Before and after'),
  footer: () => h('button', { 'data-testid': 'my-act' }, 'Approve'),
};

const mount = (
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = FILLED,
) =>
  mountInApp(MqReviewView, {
    props: { ...base, ...props },
    slots,
    attachTo: document.body,
  });
const $ = (selector: string) => document.body.querySelector(selector);
const $$ = (selector: string) => [...document.body.querySelectorAll(selector)];
const button = (label: string) => $(`button[aria-label="${label}"]`) as HTMLButtonElement;

describe('MqReviewView', () => {
  it('draws the header, the two panes and the footer in the page, with no dialog', async () => {
    await mount({ tab: 'text' });
    expect($('[role="dialog"]')).toBeNull();
    expect($('[data-testid="header-title"] [data-testid="my-title"]')).not.toBeNull();
    expect($('[data-testid="header-subtitle"] [data-testid="my-subtitle"]')).not.toBeNull();
    expect($('[data-testid="header-steps"] [data-testid="my-stepper"]')).not.toBeNull();
    const [left, right] = [...$('[data-testid="window-panes"]')!.children];
    expect(left!.querySelector('[data-testid="my-context"]')).not.toBeNull();
    expect(left!.querySelector('[data-testid="tab-text"]')).not.toBeNull();
    expect(right!.querySelector('[data-testid="my-banner"]')).not.toBeNull();
    expect($('[data-testid="my-act"]')).not.toBeNull();
  });

  it('heads the page with its title, a plain h1 unless the container gives its own element', async () => {
    await mount();
    const heading = $('[data-testid="header-title"] h1')!;
    expect(heading.querySelector('[data-testid="my-title"]')).not.toBeNull();
    expect(document.body.querySelectorAll('h1')).toHaveLength(1);
  });

  it('takes the element its container gives for the title', async () => {
    await mount({ titleAs: 'h2' });
    expect($('[data-testid="header-title"] h1')).toBeNull();
    expect($('[data-testid="header-title"] h2 [data-testid="my-title"]')).not.toBeNull();
  });

  it('draws the container’s buttons on the title line, after the queue', async () => {
    await mount(
      {},
      {
        ...FILLED,
        'header-trailing': () => h('button', { 'aria-label': 'Back to the window' }),
      },
    );
    const back = button('Back to the window');
    expect($('[data-testid="header-title"]')!.contains(back)).toBe(true);
    expect(
      button('Next').compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('asks for the previous and the next item, and keeps no close of its own', async () => {
    const wrapper = await mount({ hasPrevious: true, hasNext: true });
    button('Previous').click();
    button('Next').click();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('previous')).toHaveLength(1);
    expect(wrapper.emitted('next')).toHaveLength(1);
    expect(button('Close')).toBeNull();
  });

  it('shows the chosen tab’s slot, the tab a model', async () => {
    const wrapper = await mount({ tab: 'text' });
    expect($('[data-testid="tab-log"]')).toBeNull();
    $$('[role="tab"]')[1]!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:tab')?.at(-1)).toEqual(['log']);
    await wrapper.setProps({ tab: 'log' });
    expect($('[data-testid="tab-log"]')).not.toBeNull();
  });

  it('numbers its sections in order', async () => {
    await mount();
    const titles = [...$('ol[aria-label="Steps of the decision"]')!.querySelectorAll('h3')].map(
      (t) => t.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(titles).toEqual(['1 Proposal', '2 Your decision', '3 The change']);
  });

  it('while loading: the title read out beside a skeleton, no panes and no footer', async () => {
    await mount({ loading: true });
    expect($('h1')?.textContent?.trim()).toBe('A case');
    expect($('[data-testid="modal-loading"]')).not.toBeNull();
    expect($('[data-testid="window-panes"]')).toBeNull();
    expect($('[data-testid="my-act"]')).toBeNull();
  });

  it('is a column that takes its container’s height, the body between header and footer', async () => {
    await mount();
    const root = $('[data-testid="view-header"]')!.parentElement!;
    expect([...root.classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'flex-1', 'min-h-0']));
    const body = $('[data-testid="window-panes"]')!.parentElement!;
    expect([...body.classList]).toEqual(
      expect.arrayContaining(['flex-1', 'overflow-y-auto', 'lg:min-h-0', 'lg:overflow-hidden']),
    );
  });

  it.each([false, true])('draws the container’s line above the title, outside the heading (loading: %s)', async (loading) => {
    await mount({ loading }, { ...FILLED, eyebrow: () => h('nav', { 'data-testid': 'my-trail' }, 'Items') });
    const trail = $('[data-testid="my-trail"]')!;
    const heading = $('[data-testid="header-title"] h1')!;
    expect($('[data-testid="header-title"]')!.contains(trail)).toBe(true);
    expect(heading.contains(trail)).toBe(false);
    expect(trail.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  // The containers forward the view's props in one place: a prop added to the view reaches
  // both without a change in them.
  it.each([
    ['MqReviewWindow', MqReviewWindow],
    ['MqReviewPage', MqReviewPage],
  ])('lends %s every prop but its title element', (_name, container) => {
    const props = (component: unknown) => Object.keys((component as { props: object }).props);
    const lent = props(MqReviewView).filter((name) => name !== 'titleAs');
    expect(lent.length).toBeGreaterThan(10);
    expect(props(container)).toEqual(expect.arrayContaining(lent));
    expect(props(container)).not.toContain('titleAs');
  });
});
