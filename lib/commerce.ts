// Only public tracking parameters belong here. Never redirect a pricing or
// checkout link to a different page, and never change editorial source links.
export function commercialLink(officialURL: string, existing?: string, config = process.env.NEXT_PUBLIC_XAVKIT_REFERRALS) {
  const fallback = { href: officialURL, sponsored: false };
  const target = new URL(officialURL);
  if (target.protocol !== "https:") return fallback;
  const host = target.hostname.replace(/^www\./, "");
  // These programs issue full links with separate enrollment and disclosure rules.
  if (host === "higgsfield.ai" || host === "elevenlabs.io") return fallback;
  if (config) {
    try {
      const params = JSON.parse(config)?.[host];
      if (params === false) return fallback;
      if (typeof params === "string" && params) {
        const entries = [...new URLSearchParams(params)];
        if (entries.length === 1) {
          const [key, value] = entries[0];
          if (/^(fpr|ref|via|aff|referral|partner|aff_id)$/.test(key) && /^[\w.-]{1,120}$/.test(value)) {
            target.searchParams.set(key, value);
            return { href: target.href, sponsored: true };
          }
        }
      }
    } catch {
      // A configuration typo must not break the directory.
    }
  }
  if (existing) {
    try {
      const previous = new URL(existing);
      if (previous.origin === target.origin && !previous.username && !previous.password) {
        return { href: previous.href, sponsored: true };
      }
    } catch {
      return fallback;
    }
  }
  return fallback;
}

// Keep the program-issued URL intact. The public price table remains a separate direct link.
export function higgsfieldHomepage(link = process.env.NEXT_PUBLIC_HIGGSFIELD_HOMEPAGE) {
  if (!link || !/^https:\/\/(?:www\.)?higgsfield\.ai\/?\?[\w-]+=[\w.~-]{1,200}$/.test(link)) return;
  const [key] = new URL(link).searchParams.keys();
  if (["via", "ref", "fpr", "aff", "affiliate", "partner", "referral"].includes(key)) return link;
}
