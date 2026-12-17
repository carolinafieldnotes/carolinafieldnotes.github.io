"""Run with python tools/headers.py to refresh the static, JS-optional mastheads."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
GUIDES = [
    ("North Belmont", "north-belmont.html"),
    ("Downtown Mansions", "belmont-mansions.html"),
    ("Gaston Field Guide", "gaston.html"),
    ("Storm History", "belmont-storms.html"),
    ("Haunted &amp; Creepy", "haunted.html"),
    ("Standing Sites", "standing-sites.html"),
]
MAPS = [
    ("County Atlas", "counties.html"),
    ("Map Desk", "map-desk.html"),
    ("Cemetery Atlas", "gaston-cemeteries.html"),
    ("Infrastructure That Leads Nowhere", "infrastructure-atlas.html"),
]


# Every investigation has a card or a collection link on the cover.
def home_destinations():
    links = {"index.html#collections": "#collections", "find.html": "#ff-q"}
    links.update({"residential-leads.html": "#documented-decay", "standing-sites.html": "#standing-sites"})
    stories = json.loads((ROOT / "data/featured-investigations.json").read_text())
    for story in stories:
        links[story["url"].split("#")[0]] = "#" + story["id"]
    return links


COMPASS = '''<svg viewBox="0 0 40 40" aria-hidden="true" fill="none"><circle cx="20" cy="20" r="15" stroke="currentColor"/><circle cx="20" cy="20" r="12" stroke="currentColor" stroke-dasharray="1 3"/><path d="M20 0l3.1 15.7L40 20l-16.9 3.2L20 40l-3.7-16.8L0 20l16.3-4.3z" fill="currentColor"/></svg>'''
SEARCH = '''<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'''


def header(page):
    home = page.name == "index.html"
    destinations = home_destinations() if home else {}
    # The standalone infrastructure guide is also distributed as a download.
    base = "" if page.parent == ROOT else "https://carolinafieldnotes.github.io/"

    def link(label, path, attrs=""):
        active = ' aria-current="page"' if path == page.name else ""
        dest = destinations.get(path, path)
        return f'<a href="{base}{dest}"{attrs}{active}>{label}</a>'

    def menu(title, items):
        links = "".join(link(*item) for item in items)
        return f'<details name="atlas"><summary>{title}</summary><div>{links}</div></details>'

    brand = COMPASS + "Carolina Fieldnotes"
    logo = f'<span class="cf-logo">{brand}</span>' if home else link(brand, "index.html", ' class="cf-logo"')
    return f'''<header class="cf-mast">
  {logo}
  <nav aria-label="Main navigation" class="cf-global-nav">
    {menu("Field Guides", GUIDES)}
    {menu("Maps", MAPS)}
    {link("Documented Decay", "residential-leads.html")}
    {link("Vanishing Towns", "towns.html")}
    {link("Population Explorer", "populations.html")}
    {menu("Browse All", [("Place Index", "places.html"), ("Collections", "index.html#collections")])}
    {link(SEARCH, "find.html", ' aria-label="Search"')}
  </nav>
</header>'''


if __name__ == "__main__":
    for path in [*ROOT.glob("*.html"), *ROOT.glob("downloads/**/*.html")]:
        old = path.read_text()
        new, n = re.subn('<header class="cf-mast">.*?</header>', header(path), old, flags=re.S)
        if n != 1:
            raise ValueError(f"Expected one masthead in {path}")
        if path.parent != ROOT:
            css = (ROOT / "assets/masthead.css").read_text()
            new = re.sub('<style id="masthead">.*?</style>', f'<style id="masthead">{css}</style>', new, flags=re.S)
        if new != old:
            path.write_text(new)
