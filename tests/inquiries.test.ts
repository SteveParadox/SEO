import test from "node:test";
import assert from "node:assert/strict";
import { inquiryLink, publicInbox } from "../lib/inquiries";

test("public requests use the project issue form and exclude private campaign questions", () => {
  for (const topic of ["sponsorship", "listing", "correction", "general"] as const) {
    const url = new URL(inquiryLink(topic, ""));
    assert.equal(url.origin + url.pathname, "https://github.com/SteveParadox/SEO/issues/new");
    assert.ok(url.searchParams.get("title"));
    assert.match(url.searchParams.get("body")!, /Public request/);
    assert.doesNotMatch(url.searchParams.get("body")!, /Audience and budget|Campaign dates|@/);
  }
});

test("only a single configured address enables email, with a private sponsorship brief", () => {
  assert.equal(publicInbox(""), "");
  assert.equal(publicInbox("hello@example.org?cc=x@example.org"), "");
  assert.equal(publicInbox("hello@example.org\nBcc:someone@example.org"), "");
  const url = new URL(inquiryLink("sponsorship", "hello@example.org"));
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "hello@example.org");
  assert.match(url.searchParams.get("body")!, /Campaign dates/);
});
