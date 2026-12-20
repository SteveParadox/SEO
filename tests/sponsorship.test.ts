import assert from "node:assert/strict";
import test from "node:test";
import { inquiryLink } from "../lib/inquiries";
import { activePlacement, placements, withCalculator } from "../lib/sponsorship";
import { acceptsBookings, bookingDestination } from "../lib/sponsorship-bookings";

const example = {
  slug: "gpu-cloud-cost-calculator", name: "Demo", copy: "Compare hourly rates.",
  host: "example.com", url: "https://example.com/gpu",
  start: "2027-01-01", end: "2027-01-31",
};

test("a single approved placement is active on its calculator for its inclusive UTC date range", () => {
  const rows = placements(JSON.stringify([{ ...example, privateNote: "removed" }]));
  assert.deepEqual(rows, [example]);
  for (const day of [example.start, example.end]) {
    assert.deepEqual(activePlacement(rows, example.slug, day), example);
    assert.equal(activePlacement(rows, "kling-credit-calculator", day), undefined);
    assert.equal(activePlacement([...rows, ...rows], example.slug, day), undefined);
  }
  for (const day of ["", "2026-12-31", "2027-02-01"]) {
    assert.equal(activePlacement(rows, example.slug, day), undefined);
  }
});

test("invalid sponsors or off-site destinations are omitted", () => {
  for (const raw of ["", "not JSON", "null", "[{}]", "[null]"]) assert.deepEqual(placements(raw), []);
  for (const invalid of [
    { url: "https://example.com.evil.test/" }, { url: "http://example.com/" },
    { url: "https://user@example.com/" }, { url: "javascript:void(0)" },
    { url: "https://example.com@outside.test/" }, { url: "https://example.com:444/" },
    { slug: "guess" }, { copy: "x".repeat(141) }, { start: "2027-02-29", end: "2027-03-01" },
    { start: "2027-02-14" }, { host: "127.0.0.1", url: "https://127.0.0.1/" },
  ]) assert.deepEqual(placements(JSON.stringify([{ ...example, ...invalid }])), []);
});

test("sponsors can ask about a specific page without sharing private details on GitHub", () => {
  const request = new URL(withCalculator(inquiryLink("sponsorship", ""), example.slug));
  const body = request.searchParams.get("body")!;
  assert.match(body, /GPU cloud cost calculator/);
  assert.doesNotMatch(body, /Audience and budget|Campaign dates/);
  const email = withCalculator(inquiryLink("sponsorship", "partner+ad@example.com"), example.slug);
  assert.ok(email.startsWith("mailto:partner+ad@example.com?"));
  assert.match(email, /GPU%20cloud%20cost%20calculator/);
  assert.equal(withCalculator("https://example.com/", "unknown"), "https://example.com/");
});

test("only an agreed reference can open its unexpired Paystack page, with no public default", () => {
  const reference = "a".repeat(32);
  const row = { reference, paystackUrl: "https://paystack.com/pay/example-fixed", expires: "2035-04-30" };
  const data = JSON.stringify([row]);
  assert.equal(acceptsBookings(""), false);
  assert.equal(acceptsBookings("malformed"), false);
  assert.equal(bookingDestination(reference, data, "2035-04-30"), row.paystackUrl);
  assert.equal(bookingDestination(reference, data, "2035-05-01"), undefined);
  assert.equal(bookingDestination(reference, JSON.stringify([row, row]), "2035-04-30"), undefined);
  assert.equal(bookingDestination("b".repeat(32), data, "2035-04-30"), undefined);
  for (const paystackUrl of ["https://paystack.com/", "https://other.test/pay/store",
    "https://paystack.com/pay/store?amount=1", "http://paystack.com/pay/store"]) {
    assert.equal(bookingDestination(reference, JSON.stringify([{ ...row, paystackUrl }]), "2035-04-30"), undefined);
  }
});
