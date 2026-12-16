/**
 * Critical flow: launch → list renders → search narrows results → tap a card
 * → detail opens → switch to Traits tab.
 *
 * Why this flow:
 *   - It exercises the two core user stories in the brief ("browse smoothly"
 *     and "narrow down to find the right fit") in one test.
 *   - It touches the full data path (persister rehydration or network fetch,
 *     filter pipeline, navigation, tab-view rendering), so a regression in
 *     any layer breaks it.
 */

import {device, element, by, expect, waitFor} from 'detox';

const TIMEOUT_LONG = 60_000;

describe('Breed explorer · critical flow', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: {notifications: 'YES'},
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('loads the breed list and reaches the detail screen via search', async () => {
    // --- List renders ---
    await waitFor(element(by.id('breed-list-screen')))
      .toBeVisible()
      .withTimeout(TIMEOUT_LONG);

    await waitFor(element(by.id('breed-list')))
      .toBeVisible()
      .withTimeout(TIMEOUT_LONG);

    // --- Search narrows the list ---
    await element(by.id('search-input')).tap();
    await element(by.id('search-input')).replaceText('poodle');

    // Wait past the 220ms debounce.
    await waitFor(element(by.id('breed-card-Poodle')))
      .toBeVisible()
      .withTimeout(5_000);

    // --- Tap through to detail ---
    await element(by.id('breed-card-Poodle')).tap();

    await waitFor(element(by.id('breed-detail-screen')))
      .toBeVisible()
      .withTimeout(10_000);

    await expect(element(by.id('breed-detail-title'))).toHaveText('Poodle');

    // --- Traits tab renders the pip meters ---
    await element(by.text('Traits')).tap();
    await waitFor(element(by.id('trait-profile')))
      .toBeVisible()
      .withTimeout(5_000);
  });
});
