"""Refresh public Google Scholar citation snapshot via SerpApi."""
import datetime
import json
import os
from pathlib import Path
import urllib.parse
import urllib.request

AUTHOR = "D-9KQQYAAAAJ"
OUT = Path("data/scholar-top5.json")

def main():
    key = os.environ.get("SERPAPI_KEY")
    if not key:
        raise SystemExit("Missing SERPAPI_KEY repository secret. Existing data preserved.")
    params = {"engine": "google_scholar_author", "author_id": AUTHOR,
              "hl": "en", "num": 20, "api_key": key}
    url = "https://serpapi.com/search.json?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(url, timeout=45) as response:
            payload = json.load(response)
    except Exception:
        raise SystemExit("Scholar API request failed. Existing data preserved.") from None
    if payload.get("error") or not isinstance(payload.get("articles"), list):
        raise SystemExit("Scholar API returned an error or missing articles. Existing data preserved.")
    records = []
    seen = set()
    for item in payload["articles"]:
        if not isinstance(item, dict):
            raise SystemExit("Invalid article format. Existing data preserved.")
        cid = item.get("citation_id", "")
        title = item.get("title", "")
        count = (item.get("cited_by") or {}).get("value", 0)
        if not isinstance(cid,str) or not cid.startswith(AUTHOR + ":") or not isinstance(title,str) or not title.strip() or not isinstance(count,int) or count < 0:
            raise SystemExit("Invalid article data. Existing data preserved.")
        if cid in seen:
            continue
        seen.add(cid)
        records.append({"citation_id": cid, "title": title, "authors": item.get("authors") or "",
                        "publication": item.get("publication") or "", "year": str(item.get("year") or ""),
                        "citations": count})
    records.sort(key=lambda a: -a["citations"])
    if len(records) < 5:
        raise SystemExit("Fewer than five articles returned. Existing data preserved.")
    snapshot = {"author_id": AUTHOR, "source": "Google Scholar via SerpApi",
                "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "articles": records[:5]}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    temp = OUT.with_suffix(".tmp")
    temp.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(OUT)
    print("Updated five citation-ranked publications.")

if __name__ == "__main__":
    main()
