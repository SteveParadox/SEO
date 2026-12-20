"use client";

import { withCalculator } from "@/lib/sponsorship";
import { track } from "@vercel/analytics";
import { inquiryLink, type InquiryKind } from "@/lib/inquiries";

export function InquiryLink({ kind, label, slug }: { kind: InquiryKind; label: string; slug?: string }) {
  const href = withCalculator(inquiryLink(kind), slug);
  const isPublic = href.startsWith("https:");
  const style = kind === "general" ? "font-medium underline" :
    "mt-auto inline-flex justify-center rounded-lg px-5 py-3 text-center font-semibold " +
    (kind === "sponsorship" ? "bg-white text-[#102446] hover:bg-blue-100" : "bg-[#1748dd] text-white hover:bg-blue-800");
  return (
    <a href={href} rel={isPublic ? "nofollow noopener noreferrer" : undefined} className={style}
      onClick={() => track(isPublic ? "inquiry_github_click" : "inquiry_email_click", { kind, page: slug ?? "general" })}>
      {label}
    </a>
  );
}
