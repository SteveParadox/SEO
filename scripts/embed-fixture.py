"""Optional local runner; install sentence-transformers in an isolated venv."""
import argparse
import json
from sentence_transformers import SentenceTransformer

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("fixture")
parser.add_argument("model")
parser.add_argument("--revision", required=True, help="Pin model commit")
parser.add_argument("--output", required=True)
args = parser.parse_args()
with open(args.fixture, encoding="utf-8") as fp:
    fixture = json.load(fp)
model = SentenceTransformer(args.model, revision=args.revision, trust_remote_code=False, device="cpu")
documents = fixture["documents"]
queries = fixture["queries"]
dv = model.encode_document([d["text"] for d in documents], convert_to_numpy=True)
qv = model.encode_query([q["query"] for q in queries], convert_to_numpy=True)
payload = {
    "model": args.model + "@" + args.revision,
    "documents": [{"id": d["id"], "vector": v.tolist()} for d, v in zip(documents, dv, strict=True)],
    "queries": [{"query": q["query"], "vector": v.tolist()} for q, v in zip(queries, qv, strict=True)],
}
with open(args.output, "w", encoding="utf-8") as fp:
    json.dump(payload, fp, allow_nan=False)
