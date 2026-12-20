"use client";

import { track } from "@vercel/analytics";
const topics = {
  sponsorship: ["Calculator sponsorship", "Company and product URL\nCalculator page\nCampaign dates\nAudience and budget\n"],
  listing: ["Product submission", "Product name and URL\nPricing page\nWhat a customer can do with it\n"],
  correction: ["Correction", "Xavkit page\nCorrection\nSource URL\nCountry and billing period if applicable\n"],
};

export function InquiryLink({kind, label}: {kind: keyof typeof topics; label:string}) {
  const [subject, body] = topics[kind];
  const href = "mailto:contact@xavkit.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  return <a href={href} onClick={() => track("inquiry_email_click", { kind })}
    className={"mt-auto inline-flex justify-center rounded-lg px-5 py-3 font-semibold " +
      (kind === "sponsorship" ? "bg-white text-[#102446] hover:bg-blue-100" : "bg-[#1748dd] text-white hover:bg-blue-800")}>{label}</a>;
}
