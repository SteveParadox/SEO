import "./site-origin";
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { DATA, getAllTagsWithCounts } from "../lib/data";
import { getAlternativePageDataBySlug, getAlternativePageStaticSlugs } from "../lib/alternatives";
import { switchingNotes } from "../lib/switching-notes";
import { topicGuide } from "../lib/topic-guides";
import config from "../next.config";
import listing from "../app/alternatives/page";
import sitemap from "../app/sitemap";

test("each original alternatives URL has exactly one guide or permanent profile destination", async () => {
  const redirects = (await config.redirects!()).filter(item => item.source.startsWith("/alternatives/"));
  const urls = new Set(sitemap().map(item => new URL(item.url).pathname));
  const guides = new Set(getAlternativePageStaticSlugs());
  const index = renderToStaticMarkup(listing());
  const copy = new Set<string>();
  assert.equal(redirects.length, Object.keys(switchingNotes).length);
  assert.equal(guides.size + redirects.length, DATA.tools.length);
  for (const tool of DATA.tools) {
    const slug = tool.slug;
    const path = "/alternatives/" + slug;
    const redirect = redirects.find(item => item.source === path);
    const note = switchingNotes[slug];
    const page = getAlternativePageDataBySlug(slug);
    assert.equal(Boolean(page), guides.has(slug));
    assert.equal(Boolean(page), urls.has(path));
    assert.equal(Boolean(page), index.includes(`href="${path}"`));
    assert.ok(tool.alternatives.length >= 2, slug);
    assert.ok(tool.alternatives.every(ref => ref.slug !== slug));
    if (page) {
      assert.equal(redirect, undefined);
      assert.equal(note, undefined);
      assert.ok(page.guide.sources.length >= 2);
      assert.ok(page.description.length <= 160, slug);
      assert.ok(page.title.length <= 60, slug);
      for (const text of [page.guide.summary, page.title, page.description, ...page.guide.checks.map(c => c.task)]) {
        assert.ok(!copy.has(text), slug);
        copy.add(text);
      }
    } else {
      assert.ok(note?.trim() && !copy.has(note), slug);
      copy.add(note);
      assert.ok(redirect && redirect.permanent);
      assert.equal(redirect.destination, `/tools/${slug}#alternatives`);
      assert.ok(urls.has("/tools/" + slug));
    }
  }
  assert.equal(getAlternativePageDataBySlug("not-a-product"), null);
});

test("topic filters are useful for navigation but only curated collections enter the sitemap", () => {
  const urls = new Set(sitemap().map(item => new URL(item.url).pathname));
  for (const {tag, count} of getAllTagsWithCounts()) {
    const guide = topicGuide(tag);
    assert.equal(urls.has("/tags/" + encodeURIComponent(tag)), Boolean(guide && count >= 2), tag);
    if (guide) assert.ok(urls.has(guide.href), guide.href);
  }
});
