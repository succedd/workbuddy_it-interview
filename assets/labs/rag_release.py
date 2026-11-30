"""An offline retrieval, evaluation, canary and rollback rehearsal."""
from collections import Counter

sources = {"returns-v2": "returns refund 14 days", "warranty-v3": "warranty repair 24 months"}
queries = [("refund", "returns-v2"), ("repair", "warranty-v3")]


def index(documents):
    return {key: Counter(text.lower().split()) for key, text in documents.items()}


def retrieve(snapshot, query):
    hits = [(sum(tokens[word] for word in query.lower().split()), key)
            for key, tokens in snapshot.items()]
    score, key = max(hits, default=(0, None))
    return key if score else None


def evaluate(snapshot):
    return [(query, expected, retrieve(snapshot, query)) for query, expected in queries
            if retrieve(snapshot, query) != expected]


stable = index(sources)
incomplete = index({"returns-v2": sources["returns-v2"]})
assert evaluate(incomplete) == [("repair", "warranty-v3", None)]
print("blocked", evaluate(incomplete))
candidate = index(sources)
assert not evaluate(candidate)
print("canary: 1 of 10 synthetic requests")
active = candidate
for i in range(10):
    selected = active if i % 10 == 0 else stable
    assert retrieve(selected, "refund") == "returns-v2"
# Captured request latencies are fixtures; the threshold is the lab's release rule.
canary_ms = [310, 1700]
if max(canary_ms) > 1500:
    active = stable
print("rollback verified", active is stable and not evaluate(active))
