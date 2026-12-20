const topics = {
  sponsorship: {
    title: "Calculator sponsorship",
    email: "Company and product URL\nCalculator page\nCampaign dates\nAudience and budget",
    public: "Company website\nCalculator of interest\nCompany contact page for a private reply",
  },
  listing: {
    title: "Product submission",
    public: "Product name and URL\nPublic pricing page\nWhat a customer can do with it",
  },
  correction: {
    title: "Pricing or editorial correction",
    public: "Xavkit page\nCorrection\nPublic source URL\nCountry and billing period if applicable",
  },
  general: {
    title: "Xavkit question",
    public: "Question or public contact page for a private reply",
  },
} as const;

export type InquiryKind = keyof typeof topics;

export function publicInbox(value = process.env.NEXT_PUBLIC_XAVKIT_CONTACT_EMAIL) {
  const address = value?.trim() ?? "";
  return /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(address) ? address : "";
}

export function inquiryLink(kind: InquiryKind, address = publicInbox()) {
  const topic = topics[kind];
  if (publicInbox(address)) {
    const body = "email" in topic ? topic.email : topic.public;
    return "mailto:" + address.trim() + "?subject=" + encodeURIComponent(topic.title) + "&body=" + encodeURIComponent(body + "\n");
  }
  const url = new URL("https://github.com/SteveParadox/SEO/issues/new");
  url.searchParams.set("title", topic.title);
  url.searchParams.set("body", "<!-- Public request. Leave out private information, budgets and account details. -->\n\n" + topic.public + "\n");
  return url.href;
}
