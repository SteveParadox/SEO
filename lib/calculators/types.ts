// All field values are numbers, including option IDs. Prices are in USD.
export type Values = Record<string, number>
export type Field = {
  key: string
  label: string
  initial: number
  min?: number // default 0
  max?: number // default 1,000,000
  integer?: boolean
  unit?: string // short suffix only
  hint?: string
  options?: { label: string; value: number; set?: Values }[] // set other (editable) fields on selection
  advanced?: boolean // group in an initially collapsed section
  visible?: (v: Values) => boolean // hidden fields keep their values
}
export type Source = { name: string; url: string }
export type Result = {
  label: string // main figure
  value: string // formatted by model
  note: string // short interpretation
  rows: { label: string; value: string; detail?: string; url?: string }[]
  warning?: string
  action?: Source // CTA button, e.g. {name: "Check Claude pricing", url: ...}
}
export type Calculator = {
  slug: string
  title: string // H1, also page title
  description: string // specific meta description and lead
  fields: Field[]
  calculate: (v: Values) => Result // called for valid inputs only
  validate?: (v: Values) => string | undefined // additional validation for combined values
  sources: Source[]
  sections: { title: string; body: string }[] // 2-4 short unique sections including a worked example and formula/limitations
}
export const defaults = (calc: Calculator): Values => Object.fromEntries(calc.fields.map(f => [f.key, f.initial]))
export function usd(n: number, decimals = 2) {
  return n.toLocaleString("en-US", {style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: decimals})
}
