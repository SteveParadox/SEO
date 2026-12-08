# Xavkit Labs expansion (2026-12-08)
Seven new routes under /labs: llm-cost-calculator, hybrid-retrieval, embedding-evaluation, prompt-compression, model-memory-calculator, coding-assistant-benchmark, rag-retrieval-latency.
## Reproducibility
Run npm run labs:advanced. Committed JSON includes per-query ranks, the dictionary baseline, reciprocal rank fusion, compression checks and retrieval coverage. The dictionary is authored with knowledge of the fixture and is an optimistic lexical proxy, not a learned embedding model. There are no vendor benchmark results. Compression measures UTF-8 bytes, not token counts or model accuracy. Browser timing is retrieval-only, computed on demand, and not a published server latency benchmark.
## Real embedding model runs (optional local dependencies)
Use a disposable Python environment, install a current compatible sentence-transformers version, pin the actual installed version and model commit. This is not a website dependency. Downloading or running a model may require compute or network access; no paid API is configured. Use trusted repositories, no custom remote code.
```sh
node scripts/export-embedding-fixture.mjs > fixture.json
python scripts/embed-fixture.py fixture.json MODEL_ID --revision MODEL_COMMIT --output run.json
```
Paste run.json in /labs/embedding-evaluation. Run another model on exactly the same fixture, keeping preprocessing and model-specific query/document instructions documented. Some models need a custom encoding adapter. The runner is supplied but not executed here. Imported scores are user-reported.
## Coding assistant trial
Give each assistant the task specs from /labs/coding-assistant-benchmark. Save candidate.mjs exporting synchronous accepts, uniqueIds, delay. For accepts return false for invalid inputs (throwing on malformed inputs also accepted); for uniqueIds and delay throw on invalid inputs. Run only in an isolated disposable environment with no secrets, network, or sensitive mounts, using an external execution timeout. The harness imports candidate code, which executes arbitrary local code. Never run an untrusted candidate on a privileged host.
```sh
node scripts/coding-benchmark.mjs ./candidate.mjs
```
Enter observed checks, end-to-end elapsed seconds and cost into the worksheet. No coding assistant was run; public tests are smoke tests, not independent hidden evaluations.
## Historical content
Six more historical records (u12/u14/u16/u18/u23/u25) revised with documentation and concrete evaluation procedures; retained URLs, IDs and no invented publication dates. They become indexable via existing source-based archive policy. 24 previously unsourced records remain archived. Other historical tools, prompts, comparisons and pricing require individual factual review. Original audit is a baseline, not a live indexing report. Search Console exports still required.
## Validation
Run npm test, npm run validate-data, npm run validate-seo, npm run lint, npm run typecheck, NEXT_PUBLIC_SITE_URL=https://xavkit.com npm run build, then npm run validate-seo:built. Check all new routes, reset behavior, import rejection, canonical URLs and mobile UI. No deployment or advertising activation in this PR.

Imported embeddings also produce BM25 and RRF hybrid comparisons on the same query labels. All imported-model comparisons use a common output depth of five and report MRR@5. Fusion uses up to five hits from each input list and returns at most five. Prior imported JSON must be regenerated with the versioned fixture, exact document text and full model commit. The supplied runner refuses existing output paths. Model identity and generated vector provenance remain user-reported.

Follow-up: reject sparse arrays and altered fixture inputs; handle subnormal vectors without losing scale invariance; revert compression when required literals would change; yield between timing batches and support cancellation. The original deterministic synthetic results are unchanged. The archived article count and model access limitations are unchanged.

Coding harness follow-up: each missing export fails its own five checks rather than aborting the entire score. Synchronous functions are mandatory. Extra cases exercise malformed and subnormal numeric values, sparse inputs, special string keys and immutable arrays. The supervisor limits a single child process to 15 seconds and 256 KiB output and rejects invalid/incomplete output; this is NOT isolation or an anti-cheating boundary, and cannot guarantee cleanup of descendant processes. Candidate code can tamper with its own process. Run in a disposable sandbox/container with no secrets, network or host mounts. No arbitrary candidate code is executed on the website.

Verification: 13 isolated regression cases passed against the staged source in a V8 assertion harness; the original raw experiment results and new downloadable fixture matched exactly. The Node subprocess supervisor, Python model runner, browser interactions, full TypeScript/lint/build and repository integration tests were not executed here. The previous GitHub quality check failed; its cause has not been established. No full CI pass is claimed.

## PR review follow-up
Latency p50 now uses the conventional median, averaging the two central observations for even samples, while p95 remains nearest rank. Trials are cancelled if the tab becomes hidden, even between timed batches. Identical document vectors are rejected instead of reporting scores determined entirely by IDs. Sparse/inherited coordinates are rejected. The Python runner checks exact fixture contents and validates dimensions, finite values, zero vectors and collapsed outputs before writing. The local coding supervisor removes most inherited environment variables and accepts existing local .mjs files only; this is not a security sandbox. Browser evaluator does not upload JSON itself, but third-party scripts may run elsewhere on the site; only use public fixture data. Existing published deterministic results are not altered by these changes. Vercel preview canonical origin configured separately from production. Full build and quality checks must pass before merge; prior GitHub job logs were unavailable.
