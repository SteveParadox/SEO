import assert from "node:assert/strict"
import test from "node:test"
import { defaults, type Calculator, type Values } from "../lib/calculators/types"
import { higgsfield, kling } from "../lib/calculators/video"

function estimate(calculator: Calculator, overrides: Values = {}) {
  const values = { ...defaults(calculator), ...overrides }
  assert.equal(calculator.validate?.(values), undefined)
  const result = calculator.calculate(values)
  const row = (label: string) => result.rows.find(r => r.label === label)?.value
  return { ...result, row }
}

test("66 credits cover two silent Kling 3.0 takes or one with native audio", () => {
  const silent = estimate(kling)
  assert.equal(silent.value, "60 credits")
  assert.equal(silent.row("Balance after project"), "6 credits")
  assert.equal(silent.row("Clips your balance covers"), "2")
  assert.equal(silent.row("Value of credits used"), "$0.80")
  const audio = estimate(kling, { mode: 2 })
  assert.equal(audio.value, "90 credits")
  assert.equal(audio.row("Clips your balance covers"), "1")
  assert.equal(audio.row("Shortfall"), "24 credits")
  assert.ok(audio.warning)
})

test("Kling clip rates depend on resolution, voice control and duration", () => {
  const costs = [30, 45, 55, 40, 60, 70, 150]
  costs.forEach((cost, index) => {
    const result = estimate(kling, { mode: index + 1, clips: 1, seconds: 5 })
    assert.equal(result.value, cost + " credits")
  })
  const max = estimate(kling, { mode: 7, seconds: 15, clips: 1, takes: 2, extras: 1 })
  assert.equal(max.value, "1,350 credits")
})

test("Higgsfield values 12 five-second Seedance 2.6 takes at the Plus renewal rate", () => {
  const reel = estimate(higgsfield)
  assert.equal(reel.value, "$23.60")
  assert.equal(reel.row("Project credits"), "480 credits")
  assert.equal(reel.row("Cost per clip kept"), "$3.93")
  assert.equal(reel.row("Clips your balance covers"), "15")
  assert.equal(reel.row("Balance after project"), "720 credits")
  const batch = estimate(higgsfield, { mode: 2, clips: 4, takes: 1, seconds: 10 })
  assert.equal(batch.row("Project credits"), "720 credits")
})

test("Kling on Higgsfield uses its own fractional credits and charges for individual retakes", () => {
  const settings = { mode: 7, seconds: 45, balance: 337.5, extras: 1, clips: 1, takes: 2 }
  const result = estimate(higgsfield, settings)
  assert.equal(result.row("Project credits"), "337.5 credits")
  assert.equal(result.row("Clips your balance covers"), "1")
  assert.equal(result.row("Balance after project"), "0 credits")
  assert.equal(result.warning, undefined)
  const small = estimate(higgsfield, { ...settings, balance: 0 })
  assert.equal(small.row("Clips your balance covers"), "0")
  assert.equal(small.row("Shortfall"), "337.5 credits")
})

test("custom quotes price the whole clip once, even with a hidden duration", () => {
  for (const calc of [kling, higgsfield]) {
    const result = estimate(calc, { mode: 0, seconds: 45, quote: 0.1, clips: 3, takes: 1, balance: 0.3, plan: 0, price: 5, allowance: 10 })
    assert.equal(result.row("Clips your balance covers"), "3")
    assert.equal(result.row("Balance after project"), "0 credits")
    assert.equal(result.row("Cost per clip kept"), "$0.05")
    assert.equal(result.warning, undefined)
  }
})

test("invalid mode lengths, unknown presets and overprecise credit amounts get useful errors", () => {
  for (const [calc, inputs] of [
    [kling, { seconds: 16 }], [kling, { seconds: 2 }],
    [higgsfield, { mode: 1, seconds: 3 }], [higgsfield, { mode: 2, seconds: 31 }],
    [higgsfield, { mode: 6, seconds: 46 }], [higgsfield, { mode: 7, seconds: 2 }],
    [kling, { mode: 0, quote: 0.0001 }], [kling, { mode: 40 }], [higgsfield, { plan: 99 }],
  ] as const) {
    assert.ok(calc.validate?.({ ...defaults(calc), ...inputs }))
  }
})

test("a quoted pack rounds the credit shortfall up to whole packs, a subscription does not", () => {
  for (const calculator of [kling, higgsfield]) {
    const pack = calculator.fields.find(f => f.key === "plan")?.options?.find(o => o.label === "My credit pack price")
    assert.ok(pack)
    const settings = { mode: 0, quote: 2.5, balance: 2.5, clips: 5, takes: 1, plan: pack.value, price: 4.5, allowance: 10 }
    const exact = estimate(calculator, settings)
    assert.equal(exact.row("Top-up cost"), "$4.50")
    assert.equal(estimate(calculator, { ...settings, balance: 2.499 }).row("Top-up cost"), "$9.00")
    assert.equal(estimate(calculator, { ...settings, balance: 12.5 }).row("Top-up cost"), "$0.00")
    assert.equal(estimate(calculator, { ...settings, plan: 0 }).row("Top-up cost"), undefined)
    assert.ok(calculator.validate?.({ ...defaults(calculator), ...settings, price: 4.123 }))
  }
})
