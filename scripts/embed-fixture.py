"""Optional local runner; install sentence-transformers in an isolated venv."""
import argparse
import json
import re
from pathlib import Path
import math

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("fixture")
parser.add_argument("model")
parser.add_argument("--revision", required=True, help="Pin model commit")
parser.add_argument("--output", required=True)
args = parser.parse_args()
if not re.fullmatch(r"[0-9a-fA-F]{40}", args.revision):
    parser.error("--revision must be a full 40-character model commit SHA")
if Path(args.fixture).stat().st_size > 100_000:
    parser.error("Fixture is too large")
if Path(args.output).exists():
    parser.error("Output already exists; choose a new filename")
with open(args.fixture, encoding="utf-8") as fp:
    fixture = json.load(fp)
canonical_path = Path(__file__).resolve().parents[1] / "public" / "fixtures" / "xavkit-engineering-v1.json"
with canonical_path.open(encoding="utf-8") as fp:
    canonical = json.load(fp)
if fixture != canonical:
    parser.error("Use the exact downloadable Xavkit fixture (including text and order)")
label = args.model + "@" + args.revision
if not args.model.strip() or len(label) > 120:
    parser.error("Model identifier plus revision must fit the evaluator\'s 120-character limit")
from sentence_transformers import SentenceTransformer
model = SentenceTransformer(args.model, revision=args.revision, trust_remote_code=False, device="cpu")
documents = fixture["documents"]
queries = fixture["queries"]
dv = model.encode_document([d["text"] for d in documents], convert_to_numpy=True)
qv = model.encode_query([q["query"] for q in queries], convert_to_numpy=True)
# Validate output against the browser evaluator before creating the result file.
if dv.ndim != 2 or qv.ndim != 2 or dv.shape[0] != len(documents) or qv.shape[0] != len(queries) or dv.shape[1] != qv.shape[1] or not 1 <= dv.shape[1] <= 4096:
    parser.error("Model returned invalid vector shape")
for vector in list(dv) + list(qv):
    values = vector.tolist()
    if not all(isinstance(x, (int, float)) and math.isfinite(x) and abs(x) <= 1e100 for x in values) or not any(values):
        parser.error("Model returned an invalid or zero vector")
if all((v == dv[0]).all() for v in dv):
    parser.error("All document vectors are identical")
payload = {
    "fixtureVersion": fixture["fixtureVersion"],
    "model": label,
    "documents": [{"id": d["id"], "text": d["text"], "vector": v.tolist()} for d, v in zip(documents, dv, strict=True)],
    "queries": [{"query": q["query"], "vector": v.tolist()} for q, v in zip(queries, qv, strict=True)],
}
with open(args.output, "x", encoding="utf-8") as fp:
    json.dump(payload, fp, allow_nan=False)
