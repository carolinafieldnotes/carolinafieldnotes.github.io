"""Exercise the real static build in an isolated, small copy of the site."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class CoverTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.site = Path(tmp.name)
        for name in ("index.html", "places.html", "assets/field-finder/index.js",
                     "tools/headers.py", "tools/search_metadata.py", "tools/update_homepage.py"):
            (self.site / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, self.site / name)
        self.manifest = self.site / "data/featured-investigations.json"
        self.manifest.parent.mkdir()
        self.entries = json.loads((ROOT / self.manifest.relative_to(self.site)).read_text())
        for item in self.entries:
            page = item["url"].split("#")[0]
            (self.site / page).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / page, self.site / page)
            path = self.site / item["image"]
            path.parent.mkdir(parents=True, exist_ok=True)
            path.touch()

    def build(self, ok=True):
        self.manifest.write_text(json.dumps(self.entries))
        run = subprocess.run([sys.executable, "-B", "tools/update_homepage.py"],
                             capture_output=True, cwd=self.site, text=True)
        self.assertEqual(run.returncode == 0, ok, run.stderr)
        return (self.site / "index.html").read_text()

    def test_rotation(self):
        newest = dict(id="quarry", title="Quarry & rail", date="9999-12-31", eyebrow="Stone",
                      url="quarry.html", image="assets/quarry.jpg", deck="A test.",
                      imageAlt='A "rail" line', collection="deep")
        (self.site / newest["url"]).touch()
        (self.site / newest["image"]).touch()
        prior = sorted(self.entries, key=lambda s: s["date"], reverse=True)
        self.entries.append(newest)
        cover = self.build()
        cards = cover.split("<!-- stories -->")[1].split("<!-- /stories -->")[0]
        self.assertEqual(re.findall('id="(.*?)"', cards), ["quarry"]+[x["id"] for x in prior[:3]])
        self.assertIn('class="lead" id="quarry"', cards)
        self.assertIn("Quarry &amp; rail", cards)
        self.assertIn('A &quot;rail&quot; line', cards)
        self.assertIn('og:image" content="https://carolinafieldnotes.github.io/assets/quarry.jpg"', cover)
        self.assertIn('name="google-site-verification"', cover)
        index = (self.site / "places.html").read_text()
        for item in self.entries:
            self.assertEqual(index.count(f'data-investigation><a href="{item["url"]}"'), 1)
        for item in prior[3:]:
            group = item.get("collection", "local")
            block = cover.split(f"<!-- {group} -->")[1].split(f"<!-- /{group} -->")[0]
            self.assertIn(f'id="{item["id"]}"', block)
        self.assertIn("quarry.html", (self.site / "assets/field-finder/index.js").read_text())
        urls = [loc.text for loc in ET.parse(self.site / "sitemap.xml").iterfind("./{*}url/{*}loc")]
        self.assertIn("https://carolinafieldnotes.github.io/quarry.html", urls)
        self.assertEqual(len(urls), len(set(urls)))
        self.assertEqual(self.build(), cover)
        self.assertEqual(index, (self.site / "places.html").read_text())

    def test_invalid_input(self):
        original = (self.site / "index.html").read_text()
        first = self.entries[0]
        for change in ({"date": "2026-02-29"}, {"image": "assets/missing.jpg"},
                       {"id": self.entries[1]["id"]}, {"url": "absent.html"}):
            self.entries[0] = first | change
            self.assertEqual(self.build(ok=False), original)


if __name__ == "__main__":
    unittest.main()
