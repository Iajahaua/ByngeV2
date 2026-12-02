import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROVIDERS,
  addSearchHistoryTerm,
  addToWatchlist,
  buildPersonalizedRecommendations,
  computeHoverPreviewPosition,
  createCustomProvider,
  createMediaKey,
  filterAndSortMedia,
  formatRating,
  formatRuntime,
  formatYear,
  isInWatchlist,
  recordRecentlyViewed,
  removeFromWatchlist,
  toggleWatchlistItem,
  validateExternalUrl,
} from './catalogLogic';
import { CURATED_ITEMS } from '../data/curatedCatalog';

test('watchlist deduplicates by stable mediaType:id key and supports add/remove/toggle', () => {
  const dune = CURATED_ITEMS[0];
  const sev = CURATED_ITEMS.find((i) => i.mediaType === 'tv')!;

  let list = addToWatchlist([], dune);
  assert.equal(list.length, 1);
  assert.equal(isInWatchlist(list, dune.mediaType, dune.id), true);

  // Duplicate add should be ignored
  list = addToWatchlist(list, dune);
  assert.equal(list.length, 1);

  // Adding a second title places it first
  list = addToWatchlist(list, sev);
  assert.equal(list.length, 2);
  assert.equal(list[0].key, createMediaKey(sev.mediaType, sev.id));

  // Toggle removes existing
  const toggled = toggleWatchlistItem(list, dune);
  assert.equal(toggled.added, false);
  assert.equal(toggled.next.length, 1);

  // Remove clears remaining
  const empty = removeFromWatchlist(toggled.next, sev.mediaType, sev.id);
  assert.equal(empty.length, 0);
});

test('validateExternalUrl accepts https/http URLs and blocks javascript/data/invalid URLs', () => {
  const ok = validateExternalUrl('https://bingr.st/home');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'https://bingr.st/home');

  const autoHttps = validateExternalUrl('vidbox.wtf/home');
  assert.equal(autoHttps.valid, true);
  assert.equal(autoHttps.normalized, 'https://vidbox.wtf/home');

  const jsScheme = validateExternalUrl('javascript:alert(1)');
  assert.equal(jsScheme.valid, false);

  const dataScheme = validateExternalUrl('data:text/html,<script>alert(1)</script>');
  assert.equal(dataScheme.valid, false);

  const empty = validateExternalUrl('   ');
  assert.equal(empty.valid, false);
});

test('createCustomProvider creates valid registry entries and rejects bad input', () => {
  const bad = createCustomProvider(DEFAULT_PROVIDERS, {
    name: 'A',
    url: 'https://example.com',
    description: 'Too short name',
  });
  assert.ok(bad.error);
  assert.equal(bad.provider, undefined);

  const good = createCustomProvider(DEFAULT_PROVIDERS, {
    name: 'Criterion Channel',
    url: 'criterionchannel.com',
    description: 'Restored classic and contemporary cinema.',
  });
  assert.equal(good.error, undefined);
  assert.ok(good.provider);
  assert.equal(good.provider.monogram, 'CC');
  assert.equal(good.provider.url, 'https://criterionchannel.com/');
  assert.equal(good.provider.enabled, true);
});

test('filterAndSortMedia filters by mediaType, genre, decade, query, and sorts reliably', () => {
  const tvOnly = filterAndSortMedia(CURATED_ITEMS, { mediaType: 'tv', sortBy: 'rating' });
  assert.ok(tvOnly.length > 0);
  assert.ok(tvOnly.every((item) => item.mediaType === 'tv'));
  for (let i = 1; i < tvOnly.length; i++) {
    assert.ok(tvOnly[i - 1].voteAverage >= tvOnly[i].voteAverage);
  }

  const villeneuve = filterAndSortMedia(CURATED_ITEMS, { query: 'Villeneuve', sortBy: 'title' });
  assert.ok(villeneuve.length >= 3);
  for (let i = 1; i < villeneuve.length; i++) {
    assert.ok(villeneuve[i - 1].title.localeCompare(villeneuve[i].title) <= 0);
  }

  const scifi2020s = filterAndSortMedia(CURATED_ITEMS, { genreId: 878, decade: '2020s' });
  assert.ok(scifi2020s.length > 0);
  assert.ok(scifi2020s.every((i) => i.genreIds.includes(878) && Number(formatYear(i.releaseDate)) >= 2020));
});

test('search history & recently viewed deduplicate and enforce limits', () => {
  let hist = addSearchHistoryTerm([], 'Dune');
  hist = addSearchHistoryTerm(hist, 'Severance');
  hist = addSearchHistoryTerm(hist, 'dune');
  assert.deepEqual(hist, ['dune', 'Severance']);

  let recent = recordRecentlyViewed([], CURATED_ITEMS[0], 2);
  recent = recordRecentlyViewed(recent, CURATED_ITEMS[1], 2);
  recent = recordRecentlyViewed(recent, CURATED_ITEMS[2], 2);
  assert.equal(recent.length, 2);
  assert.equal(recent[0].id, CURATED_ITEMS[2].id);
});

test('personalized recommendations prioritize preferred genres and exclude saved items', () => {
  const dune = CURATED_ITEMS[0];
  const watchlist = addToWatchlist([], dune);
  const recs = buildPersonalizedRecommendations(CURATED_ITEMS, watchlist, [], 5);
  assert.equal(recs.length, 5);
  assert.ok(recs.every((item) => item.id !== dune.id));
});

test('formatting helpers handle missing and valid values cleanly', () => {
  assert.equal(formatYear('2024-02-27'), '2024');
  assert.equal(formatYear(''), 'TBA');
  assert.equal(formatRuntime(166), '2h 46m');
  assert.equal(formatRuntime(120), '2h');
  assert.equal(formatRuntime(45), '45m');
  assert.equal(formatRating(8.42), '8.4');
  assert.equal(formatRating(0), 'NR');
});

test('computeHoverPreviewPosition centers over anchor and clamps within viewport & sidebar bounds', () => {
  const viewport = { width: 1440, height: 900 };

  // Centered anchor stays horizontally centered
  const centered = computeHoverPreviewPosition(
    { left: 600, top: 300, width: 200, height: 300 },
    viewport,
    { width: 344, height: 372 }
  );
  assert.equal(centered.left, 528);
  assert.equal(centered.width, 344);
  assert.ok(centered.top >= 16 && centered.top + 372 <= viewport.height - 16);

  // Near left desktop sidebar clamps to >= 96px
  const nearSidebar = computeHoverPreviewPosition(
    { left: 90, top: 280, width: 190, height: 285 },
    viewport,
    { width: 344, height: 372 }
  );
  assert.equal(nearSidebar.left, 96);

  // Near right edge clamps to <= width - cardWidth - 16
  const nearRight = computeHoverPreviewPosition(
    { left: 1260, top: 280, width: 190, height: 285 },
    viewport,
    { width: 344, height: 372 }
  );
  assert.equal(nearRight.left, 1440 - 344 - 16);

  // Near bottom edge clamps vertically inside viewport
  const nearBottom = computeHoverPreviewPosition(
    { left: 600, top: 760, width: 200, height: 300 },
    viewport,
    { width: 344, height: 372 }
  );
  assert.equal(nearBottom.top, 900 - 372 - 16);
});
