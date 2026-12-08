export const ADVANCED_LAB_PAGES = [
  {
    "slug": "llm-cost-calculator",
    "title": "LLM token cost and inference calculator",
    "description": "Estimate token-based inference spending with separate uncached input, cached input and output prices.",
    "kind": "Calculator",
    "body": "Enter token counts per request, the number of requests and actual provider rates per million tokens. The calculator separates cached input from uncached input. It does not fetch live prices. Use your provider's usage records; reasoning tokens, tool calls, batch discounts and non-token fees may be billed differently.",
    "method": "Cost per request = ((input − cached) × input rate + cached × cached rate + output × output rate) / 1,000,000. Multiply by request count. Rates are USD per million tokens.",
    "limits": "The defaults are illustrative, not quotes from a model provider. This estimates token spend, not end-to-end latency or server infrastructure costs. Verify billed usage and regional taxes.",
    "sources": [
      [
        "OpenAI pricing",
        "https://openai.com/api/pricing/"
      ],
      [
        "Anthropic pricing",
        "https://platform.claude.com/docs/en/about-claude/pricing"
      ]
    ]
  },
  {
    "slug": "hybrid-retrieval",
    "title": "Keyword, concept-vector and hybrid retrieval",
    "description": "Compare BM25, a transparent concept dictionary and reciprocal rank fusion on the original 16-query fixture.",
    "kind": "Executed synthetic experiment",
    "body": "We compare the existing BM25 baseline with a hand-authored dictionary vector representation and reciprocal rank fusion. The dictionary maps matching words to 12 concept counts; cosine similarity ranks documents with positive scores. Hybrid retrieval adds reciprocal ranks with k=60.",
    "method": "Use the original 12 documents and 16 queries, one expected document per query. Zero-score lexical and dictionary results are omitted; ties use document ID. The vector representation is a lexical proxy for semantic retrieval, not a learned embedding.",
    "limits": "The dictionary was designed with knowledge of the same fixture. Its performance is in-sample and likely optimistic. Do not infer that semantic search or hybrid search beats BM25 generally. Real learned embeddings can be evaluated separately on the same fixture.",
    "sources": [
      [
        "Elastic reciprocal rank fusion",
        "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion"
      ],
      [
        "OpenAI embeddings documentation",
        "https://developers.openai.com/api/docs/guides/embeddings"
      ]
    ]
  },
  {
    "slug": "embedding-evaluation",
    "title": "Embedding model accuracy evaluator",
    "description": "Compare actual embedding vectors from different models using a fixed corpus and identical relevance labels.",
    "kind": "Bring your own model results",
    "body": "Generate vectors for the provided documents and queries using any compatible embedding model. Import JSON locally to calculate top-1, top-3 and MRR. The tool retains separate evaluations for up to five runs; it never calls model APIs. Use the exact same input text, record model version and preprocessing, and follow the provider's query/document encoding conventions.",
    "method": "Cosine similarity ranks all 12 documents, including negative similarities. Each method returns at most five results; reciprocal rank fusion combines up to five candidates from each list and also returns at most five. MRR@5 treats missing expected documents as zero. Reject altered fixture text, missing or duplicate identities, zero or inconsistent vectors, and identical document vectors. Tied similarities use the fixed document-ID ordering. Download the versioned fixture or use the local Python runner.",
    "limits": "No real embedding model has been executed for this release. Imported results are user-supplied, not independently verified by Xavkit. The tiny in-sample fixture cannot establish real-world model superiority; model access and compute are the user's responsibility.",
    "sources": [
      [
        "OpenAI embeddings documentation",
        "https://developers.openai.com/api/docs/guides/embeddings"
      ],
      [
        "Sentence Transformers documentation",
        "https://www.sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html"
      ]
    ]
  },
  {
    "slug": "prompt-compression",
    "title": "Prompt compression and constraint preservation",
    "description": "Inspect a conservative blank-line compression transform, actual byte savings and explicit constraint checks.",
    "kind": "Executed text experiment",
    "body": "We remove repeated blank lines from three authored task prompts, preserve nonblank line text, and test whether exact required substrings survive. The interactive tool lets you try your own prompt locally and review both versions. The transform skips common fenced, indented, markup and triple-quoted content, and reverts if it would remove a supplied required literal.",
    "method": "Measure UTF-8 byte lengths before and after; check required literal strings in both versions. The transform is intentionally small and deterministic. It does not invoke a language model or tokenizer.",
    "limits": "Bytes are not tokens. Literal preservation is not semantic equivalence, and blank lines can carry meaning even outside detected markup. Review the output before use. To measure effectiveness, compare model outputs and actual token counts against a held-out task rubric.",
    "sources": [
      [
        "OpenAI prompt engineering",
        "https://developers.openai.com/api/docs/guides/prompt-engineering"
      ]
    ]
  },
  {
    "slug": "model-memory-calculator",
    "title": "Quantization and LLM memory calculator",
    "description": "Estimate packed weight memory and dense transformer KV cache for a specified architecture, precision and context.",
    "kind": "Calculator",
    "body": "Estimate inference memory using model parameter count, weight bits, layer count, key/value heads, head dimension, sequence length, concurrent sequences and cache precision. The default is an illustrative 7B architecture, not a specific model.",
    "method": "Weights = parameters × weight bits / 8. Dense KV bytes = 2 × layers × KV heads × head dimension × context × batch × cache bits / 8. Both are converted to GiB (2^30 bytes); optional overhead is added to their sum.",
    "limits": "This is a lower-order sizing model, not measured peak VRAM. Quantization scales, group metadata, activations, allocator fragmentation, temporary tensors, mixed precision, paged/sliding caches, offloading and training state can change actual memory substantially. Use architecture-specific settings, then measure on target hardware.",
    "sources": [
      [
        "Transformers cache strategies",
        "https://huggingface.co/docs/transformers/en/kv_cache"
      ],
      [
        "Transformers inference optimization",
        "https://huggingface.co/docs/transformers/main/llm_optims"
      ]
    ]
  },
  {
    "slug": "coding-assistant-benchmark",
    "title": "AI coding assistant benchmark kit",
    "description": "Run three small coding tasks with shared executable checks and record pass rates, elapsed time and cost.",
    "kind": "Reproducible benchmark kit",
    "body": "Use identical task specifications and a clean working directory for each assistant. Record the assistant and model version, settings, elapsed time including human review, cost, and each acceptance check. The repository contains a local executable test harness for the three tasks; the site provides a scoring worksheet.",
    "method": "Each task has five binary acceptance checks. Run the supplied harness against the assistant's code on an isolated local machine. Enter the resulting pass/fail checks and measured totals. Do not execute untrusted code in the website or provide real credentials.",
    "limits": "No external coding assistants were run for this release. These small tasks are smoke tests, not a representative software engineering benchmark. Public tests can be overfit; independent hidden cases and realistic repositories are required for stronger claims.",
    "sources": [
      [
        "Node.js test runner",
        "https://nodejs.org/api/test.html"
      ]
    ]
  },
  {
    "slug": "rag-retrieval-latency",
    "title": "RAG retrieval coverage and local latency",
    "description": "Measure evidence retrieval coverage at different top-k settings and run a local retrieval-only latency trial.",
    "kind": "Executed coverage experiment + live local timing",
    "body": "Vary the number of returned documents from one to 12 and inspect whether each expected evidence document is included. Run a short timed trial in your own browser. It measures synchronous retrieval on the 12-document fixture, without an LLM, network or vector database.",
    "method": "Coverage at k is the fraction of queries whose one expected document occurs in the returned top-k. Warm up the same retrieval function, then measure 40 batches of 16 queries using performance.now, yielding to the browser between batches; report per-query batch-average milliseconds, median and nearest-rank p95.",
    "limits": "The timing is device/browser-dependent and excludes generation, indexing, embedding inference and network time. Timer quantization, JIT and contention can affect results; p95 describes batch averages, not individual requests. This is evidence availability, not RAG answer accuracy.",
    "sources": [
      [
        "Elastic reciprocal rank fusion",
        "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion"
      ],
      [
        "Performance.now documentation",
        "https://developer.mozilla.org/en-US/docs/Web/API/Performance/now"
      ]
    ]
  }
] as const;
export type AdvancedLabSlug = typeof ADVANCED_LAB_PAGES[number]["slug"];
