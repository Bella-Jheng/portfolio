import { describe, expect, it } from 'vitest';
import { TERM_HINTS, strengthTermKey, termHintHref } from './term-hints';
import { findLearnArticle } from './seo/learn-articles';
import { LOCALES } from './i18n/locale';

describe('term hints', () => {
  it.each(Object.entries(TERM_HINTS))('%s 連到存在的知識頁段落', (_key, hint) => {
    const article = findLearnArticle(hint.slug);
    expect(article).toBeDefined();
    for (const locale of LOCALES) {
      const sections = article?.content[locale].sections ?? [];
      if (hint.section) {
        expect(hint.section).toBeGreaterThanOrEqual(1);
        expect(hint.section).toBeLessThanOrEqual(sections.length);
      }
      expect(hint.content[locale].title).not.toBe('');
      expect(hint.content[locale].body).not.toBe('');
    }
  });

  it('連結帶段落錨點', () => {
    expect(termHintHref(TERM_HINTS.dayMaster)).toBe('/learn/day-master#section-2');
  });

  it('從強、從弱導到從格說明，身強、身弱導到一般強弱說明', () => {
    expect(strengthTermKey('從強')).toBe('follow');
    expect(strengthTermKey('從弱')).toBe('follow');
    expect(strengthTermKey('身強')).toBe('strength');
    expect(strengthTermKey('身弱')).toBe('strength');
  });
});
