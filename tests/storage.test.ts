import assert from "node:assert/strict"
import test from "node:test"
import { defaults, type Values } from "../lib/calculators/types"
import { asDraft, evaluate } from "../lib/calculators/inputs"
import { storage } from "../lib/calculators/storage"
import { readScenario, scenarioHash } from "../lib/calculators/share"

const run = (options: Values) => evaluate(storage, asDraft({ ...defaults(storage), ...options }))

test("ten minutes of 8 Mbps video and 384 kbps audio require 628.8 MB", () => {
  const result = run({}).result!
  assert.equal(result.value, "628.8 MB")
  assert.equal(result.rows[0].value, "600 MB")
  assert.equal(result.rows[1].value, "28.8 MB")
  assert.equal(run({ takes: 3, backups: 1 }).result!.rows[2].value, "3.773 GB")
  assert.equal(run({ minutes: 0, seconds: 1, video: 0.001, audio: 0 }).result!.value, "0.125 kB")
})

test("the video target leaves room for audio and rounds down in whole kbps", () => {
  const reverse = run({ mode: 1, limit: 500 })
  assert.equal(reverse.result!.value, "6.149 Mbps")
  assert.equal(reverse.result!.rows[0].value, "489.975 MB")
  assert.equal(run({ video: 6.149 }).result!.value, "489.975 MB")
  assert.equal(run({ video: 6.15 }).result!.value, "490.05 MB")
  assert.equal(run({ mode: 1, limit: 628.8, reserve: 0 }).result!.value, "8 Mbps")
  assert.equal(run({ mode: 1, limit: 0.001, minutes: 0, seconds: 8, reserve: 0, audio: 0 }).result!.value, "0.001 Mbps")
  const hash = scenarioHash(storage, reverse.values)
  assert.doesNotMatch(hash, /video=/)
  assert.deepEqual(evaluate(storage, readScenario(storage, hash).draft).result, reverse.result)
})

test("capacity counts only whole files with all requested copies", () => {
  const opts = { minutes: 0, seconds: 10, video: 8, audio: 0, backups: 1, takes: 5, price: 0.5 }
  const exact = run({ ...opts, capacity: 0.1 }).result!
  assert.equal(exact.rows[2].value, "100 MB")
  assert.equal(exact.rows[3].value, "5")
  assert.equal(exact.rows[4].value, "$0.05")
  assert.equal(exact.warning, undefined)
  const partial = run({ ...opts, capacity: 0.099 }).result!
  assert.equal(partial.rows[3].value, "4")
  assert.match(partial.warning!, /1 MB/)
  assert.equal(run({ ...opts, capacity: 0.01 }).result!.rows[3].value, "0")
})

test("impossible limits, empty durations and invalid inputs yield no answer", () => {
  const invalid: Values[] = [
    { mode: 1, limit: 28.8, reserve: 0 }, { minutes: 0, seconds: 0 }, { video: 0 },
    { video: 0.0011 }, { takes: 1.5 }, { backups: -1 }, { mode: 1, reserve: 100 },
    { audio: 1.5 }, { mode: 1, limit: 0.01 }, { seconds: 60 },
  ]
  for (const inputs of invalid) assert.equal(run(inputs).result, null)
  assert.ok(run({ limit: NaN }).result)
  assert.ok(run({ mode: 1, video: NaN }).result)
})
