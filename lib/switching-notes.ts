import { developerNotes } from "./guides/developer-notes";
import { mediaNotes } from "./guides/media-notes";
import { workNotes } from "./guides/work-notes";

// These former catalog-only URLs now lead to a product-specific comparison
// on the parent profile. A new tool never creates an alternatives URL on its own.
export const switchingNotes: Readonly<Record<string, string>> = {
  ...developerNotes, ...mediaNotes, ...workNotes,
};
