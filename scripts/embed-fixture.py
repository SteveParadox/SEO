"""Optional local runner; install sentence-transformers in an isolated venv."""
import argparse
import json
import re
from pathlib import Path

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
if fixture.get("fixtureVersion") != "xavkit-engineering-v1" or len(fixture.get("documents", [])) != 12 or len(fixture.get("queries", [])) != 16:
    parser.error("Use the versioned Xavkit fixture")
from sentence_transformers import SentenceTransformer
model = SentenceTransformer(args.model, revision=args.revision, trust_remote_code=False, device="cpu")
documents = fixture["documents"]
queries = fixture["queries"]
dv = model.encode_document([d["text"] for d in documents], convert_to_numpy=True)
qv = model.encode_query([q["query"] for q in queries], convert_to_numpy=True)
payload = {
    "fixtureVersion": fixture["fixtureVersion"],
    "model": args.model + "@" + args.revision,
    "documents": [{"id": d["id"], "text": d["text"], "vector": v.tolist()} for d, v in zip(documents, dv, strict=True)],
    "queries": [{"query": q["query"], "vector": v.tolist()} for q, v in zip(queries, qv, strict=True)],
}
with open(args.output, "x", encoding="utf-8") as fp:
    json.dump(payload, fp, allow_nan=False)
