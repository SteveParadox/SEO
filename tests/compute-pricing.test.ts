import assert from "node:assert/strict"
import test from "node:test"
import { api, apiTotals, gpu } from "../lib/calculators/compute"
import { asDraft, evaluate, update } from "../lib/calculators/inputs"
import { defaults, type Calculator, type Values } from "../lib/calculators/types"

function select(calc: Calculator, key: string, value: number, previous: Values = defaults(calc)) {
  const result = evaluate(calc, update(calc, asDraft(previous), key, String(value)))
  assert.ok(result.result, result.error)
  return result.values
}

test("API widget and detail page agree on the worked example and the input/output split", () => {
  const v = defaults(api)
  assert.deepEqual(apiTotals(v), [
    { name: "GPT-6.1 Terra", amount: 45 },
    { name: "Claude Sonnet 5.5", amount: 90 },
    { name: "Gemini Hydrogen", amount: 67.5 },
  ])
  const result = api.calculate(v)
  assert.deepEqual(result.rows.map(row => row.value), ["$45.00", "$90.00", "$67.50"])
  assert.equal(result.rows[0].detail, "$20.00 input + $25.00 output")
  assert.equal(result.action?.url, api.sources[0].url)
  assert.equal(apiTotals({ ...v, output: 400 })[0].amount, 40)
  assert.equal(apiTotals({ ...v, input: 1_500 })[0].amount, 40)
})

test("switching models restores their two prices without touching other providers", () => {
  let v = select(api, "openai", 1, { ...defaults(api), openaiInput: 100 })
  assert.deepEqual([v.openaiInput, v.openaiOutput], [0.1, 0.5])
  assert.deepEqual(apiTotals(v).map(r => r.amount), [4.5, 90, 67.5])
  v = select(api, "anthropic", 1, v)
  const tie = api.calculate(v)
  assert.match(tie.note, /OpenAI and Anthropic show the same total/)
  assert.equal(tie.action, undefined)
  assert.equal(apiTotals(select(api, "google", 1))[2].amount, 18.5)
  assert.equal(apiTotals(select(api, "openai", 2))[0].amount, 360)
  assert.equal(apiTotals(select(api, "anthropic", 2))[1].amount, 180)
  assert.equal(apiTotals(select(api, "google", 2))[2].amount, 180)
})

test("one token, no calls, missing token counts and custom rates", () => {
  const v = { ...defaults(api), input: 1, output: 0, calls: 1 }
  assert.equal(api.calculate(v).value, "$0.000001")
  assert.equal(api.calculate({ ...v, calls: 0 }).value, "$0.00")
  assert.ok(api.validate?.({ ...v, input: 0 }))
  const custom = api.calculate({ ...v, googleInput: 0.01 })
  assert.equal(custom.value, "$0.00000001")
  assert.match(custom.rows[2].detail ?? "", /your rates/)
  assert.equal(custom.action?.url, api.sources[2].url)
})

test("GPU estimates track the schedule, selected card and rate edits", () => {
  const v = defaults(gpu)
  const result = gpu.calculate(v)
  assert.deepEqual(result.rows.map(row => row.value), ["$702.40", "$720.00", "$782.40"])
  assert.equal(gpu.calculate({ ...v, hours: 24, days: 30 }).value, "$3,160.80")
  assert.equal(gpu.calculate({ ...v, runpod: 5 }).action?.url, gpu.sources[1].url)
  const b200 = gpu.calculate(select(gpu, "card", 1))
  assert.deepEqual(b200.rows.map(row => row.value), ["$1,438.40", "$1,360.00", "$1,278.40"])
  assert.equal(b200.action?.url, gpu.sources[2].url)
})

test("monthly extras count once even with fractional hours, multiple instances or no running GPU", () => {
  const v = { ...defaults(gpu), runpodExtra: 20, instances: 4, hours: 0.5, days: 3 }
  const result = gpu.calculate(v)
  assert.equal(result.rows[0].value, "$46.34")
  assert.equal(result.value, "$27.00")
  assert.equal(gpu.calculate({ ...v, hours: 0 }).rows[0].value, "$20.00")
  assert.equal(gpu.calculate({ ...v, days: 0 }).action, undefined)
})

test("invalid card IDs and out-of-range workloads cannot produce quotes", () => {
  for (const [calc, key, raw] of [[gpu, "card", "2"], [gpu, "hours", "25"], [api, "input", "100001"], [api, "calls", "-1"], [api, "output", ""]] as const) {
    const draft = { ...asDraft(defaults(calc)), [key]: raw }
    const { errors, result } = evaluate(calc, draft)
    assert.ok(errors[key])
    assert.equal(result, null)
  }
})
