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

Imported embeddings also produce BM25 and RRF hybrid comparisons on the same query labels. Fusion uses up to five hits from each list; full vector/BM25 ranks and limited-pool hybrid ranks are explicitly distinguished. Model identity and generated vector provenance remain user-reported.
