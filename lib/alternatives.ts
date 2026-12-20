import { DATA, getToolBySlug } from "./data";
import { evaluationGuide } from "./evaluation-guides";

// A catalog relationship alone does not justify a second page. The guide's
// actual choices are the only products that may appear in its comparison.
export function getAlternativePageDataBySlug(slug: string) {
  const source = getToolBySlug(slug);
  if (!source) return null;
  const guide = evaluationGuide(`alternatives/${source.slug}`);
  if (!guide?.title || !guide.description || !guide.sources.length || !guide.revisedAt) return null;
  const alternatives = guide.choices.flatMap(({ name }) => {
    const tool = DATA.tools.find(t => t.name === name && t.id !== source.id);
    return tool ? [{ tool }] : [];
  });
  return {
    source, guide, title: guide.title, description: guide.description,
    revisedAt: guide.revisedAt, alternatives,
    relatedComparisons: guide.next.filter(link => link.href.startsWith("/comparisons/")),
  };
}

export function getAlternativePageStaticSlugs() {
  return DATA.tools.map(tool => tool.slug).filter(hasAlternativePageForTool);
}

export function hasAlternativePageForTool(slug: string) {
  return Boolean(getAlternativePageDataBySlug(slug));
}
