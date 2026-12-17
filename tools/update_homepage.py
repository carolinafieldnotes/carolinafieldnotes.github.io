"""Build the static cover, archive links, search entries and sitemap. Python 3.10+."""
from datetime import date
from html import escape, unescape
import json
import re

from headers import ROOT, header
from search_metadata import update, write_sitemap

MANIFEST = ROOT / "data/featured-investigations.json"
COLLECTIONS = ("local", "change", "deep")
REQUIRED = ("id", "title", "eyebrow", "deck", "url", "image", "imageAlt", "date")


def investigations():
    stories = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if not isinstance(stories, list) or len(stories) < 4:
        raise ValueError("The cover needs at least four investigations")
    ids, pages = set(), set()
    for item in stories:
        for key in REQUIRED:
            if not isinstance(item.get(key), str) or not item[key].strip():
                raise ValueError(f"Missing or empty {key} in {item}")
        if date.fromisoformat(item["date"]).isoformat() != item["date"]:
            raise ValueError("Use YYYY-MM-DD for the feature date")
        slug = item["id"]
        page, _, anchor = item["url"].partition("#")
        if not re.fullmatch("[a-z][a-z0-9-]*", slug) or slug in ids or page in pages:
            raise ValueError(f"Invalid or duplicate id or story URL for {slug}")
        ids.add(slug)
        pages.add(page)
        if not page.endswith(".html") or not item["image"].startswith("assets/"):
            raise ValueError(f"Expected local HTML and an assets/ image for {slug}")
        for name in (page, item["image"]):
            path = (ROOT / name).resolve()
            if not path.is_relative_to(ROOT) or not path.is_file() or not re.fullmatch(r"[\w./-]+", name):
                raise ValueError(f"Missing or invalid local file: {name}")
        if anchor and f'id="{anchor}"' not in (ROOT / page).read_text():
            raise ValueError(f"Unknown destination: {item['url']}")
        if item.get("collection", "local") not in COLLECTIONS:
            raise ValueError(f"Unknown collection for {slug}")
    # ISO dates sort chronologically. Manifest order breaks ties.
    return sorted(stories, key=lambda s: s["date"], reverse=True)


def card(item, lead):
    s = {k: escape(item[k]) for k in REQUIRED}
    cls = ' class="lead"' if lead else ""
    priority = ' fetchpriority="high"' if lead else ""
    img = f'<img src="{s["image"]}" alt="{s["imageAlt"]}"{priority}>'
    if lead and item.get("photoCaption"):
        caption = escape(item["photoCaption"])
        img = (f'<figure>{img}<figcaption>{caption} '
               f'<small>{escape(item["credit"])}</small></figcaption></figure>')
    if not lead:
        img = f'<div class="plate">{img}</div>'
    return f'''      <a{cls} id="{s['id']}" href="{s['url']}">
        {img}
        <div>
          <span>{s['eyebrow']}</span>
          <h3>{s['title']}</h3>
          <p>{s['deck']}</p>
        </div>
      </a>'''


def replace_block(html, marker, content):
    start, end = f"<!-- {marker} -->", f"<!-- /{marker} -->"
    if html.count(start) != 1 or html.count(end) != 1:
        raise ValueError(f"Expected one pair of {marker} markers")
    left, rest = html.split(start)
    right = rest.split(end)[1]
    indent = left.split("\n")[-1]
    return left + start + "\n" + (content + "\n" if content else "") + indent + end + right


def credit(story):
    text = escape(story["credit"])
    if "photoSource" in story:
        if not story["photoSource"].startswith("https://"):
            raise ValueError("Expected an HTTPS attribution link")
        text += f' <a href="{escape(story["photoSource"])}">Original photo</a>'
        if "license" in story or "licenseUrl" in story:
            if not story.get("license") or not story.get("licenseUrl", "").startswith("https://"):
                raise ValueError("Expected a license with an HTTPS link")
            text += f' (<a href="{escape(story["licenseUrl"])}">{escape(story["license"])}</a>)'
        text += "."
    return text


def cover(stories):
    path = ROOT / "index.html"
    html = path.read_text()
    html, count = re.subn(r'<header class="cf-mast">.*?</header>', lambda _: header(path), html, flags=re.S)
    if count != 1:
        raise ValueError("Missing or duplicate masthead")
    cards = "\n".join(card(item, i == 0) for i, item in enumerate(stories[:4]))
    html = replace_block(html, "stories", '    <div class="stories">\n' + cards + '\n    </div>')
    for group in COLLECTIONS:
        links = [f'        <a id="{s["id"]}" href="{escape(s["url"])}">{escape(s["title"])}</a>'
                 for s in stories[4:] if s.get("collection", "local") == group]
        html = replace_block(html, group, "\n".join(links))
    credits = " ".join(credit(s) for s in stories[:4] if s.get("credit"))
    html = replace_block(html, "credits", f"    <p>{credits} Each investigation links to its records.</p>")
    for story in stories:
        if html.count(f'href="{escape(story["url"])}"') != 1:
            raise ValueError(f"Duplicate homepage destination: {story['url']}")
        if html.count(f'id="{story["id"]}"') != 1:
            raise ValueError(f"Conflicting homepage id: {story['id']}")
    return html


def place_index(stories):
    # Preserve the hand-curated rows and interleave investigation titles by name.
    text = (ROOT / "places.html").read_text()
    text = re.sub(r'<li data-investigation>.*?</li>', '', text)
    for s in stories:
        title = escape(s["title"])
        key = re.sub(r"^(the|an|a) ", "", s["title"].lower())
        letter = key[0] if key[0] in 'abcdefghijklmnopqrstuvwxyz' else '1'
        heading = f'<h2 id="letter-{letter}">{letter.upper()}</h2><ul class="rows columns">'
        if heading not in text:
            following = next(ch for ch in sorted(re.findall(r'<h2 id="letter-(.)"', text)) if ch > letter)
            for token, addition in [(f'<h2 id="letter-{following}"', heading + '</ul>'),
                                    (f'<a class="" href="#letter-{following}"',
                                     f'<a class="" href="#letter-{letter}">{letter.upper()}</a>')]:
                text = text.replace(token, addition + token, 1)
        start = text.index(heading) + len(heading)
        end = text.index("</ul>", start)
        for row in re.finditer(r'<li[^>]*><a [^>]*>(.*?)</a>', text[start:end]):
            if re.sub(r"^(the|an|a) ", "", unescape(row[1]).lower()) > key:
                end = start + row.start()
                break
        link = f'<li data-investigation><a href="{escape(s["url"])}">{title}</a><small>Investigation</small></li>'
        text = text[:end] + link + text[end:]
    return text


def search_entries(stories):
    path = ROOT / "assets/field-finder/index.js"
    marker = "// Investigations from the cover manifest"
    original = path.read_text().split(marker)[0].rstrip()
    rows = json.loads(original.split("=", 1)[1].rstrip(";"))
    known = {row[1] for row in rows}
    additions = [[s["title"], s["url"], s["deck"], s.get("aliases", s["eyebrow"]), "Investigations"]
                 for s in stories if s["url"] not in known]
    return (original + "\n" + marker + "\n" + "globalThis.FieldFinderIndex.push(..."
            + json.dumps(additions, ensure_ascii=False) + ");\n")


def main():
    stories = investigations()
    outputs = {
        ROOT / "index.html": cover(stories),
        ROOT / "places.html": place_index(stories),
        ROOT / "assets/field-finder/index.js": search_entries(stories),
    }
    for path, contents in outputs.items():
        if path.read_text() != contents:
            path.write_text(contents)
    update(ROOT / "index.html")
    write_sitemap()
    print("Lead:", stories[0]["title"], "·", stories[0]["date"])


if __name__ == "__main__":
    main()
