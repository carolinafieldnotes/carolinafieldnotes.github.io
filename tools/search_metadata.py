"""Refresh the public HTML heads, sitemap and robots.txt with Python 3."""
from html import escape, unescape
from pathlib import Path
import json
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://carolinafieldnotes.github.io/"
DESCRIPTIONS = {
    "index": "Vanishing places, forgotten history, and Carolina oddities.",
    "jeepers-eastridge": "See Jay Miller’s 2005 photos of Jeepers! at Eastridge Mall in Gastonia, NC. Python Pit, the third-floor roller coaster at Westfield Eastridge, had a 63-inch limit.",
    "county-cabarrus": "Explore Concord and Mount Pleasant in Cabarrus County, North Carolina, including Jeepers! at Concord Mills and its Python Pit roller coaster.",
    "north-belmont": "Explore North Belmont, NC, through the Gay Theatre, Stowe Spinning, Acme Mill and a hand-drawn map of 42 landmarks in the 1950s mill villages.",
    "belmont-mansions": "Find the Stowe compound at 29 N. Main St., Belmont, NC. Compare aerial photographs, auction records and maps of the Stowe and Lineberger houses.",
    "belmont-storms": "Follow the 1916 Catawba River flood and later storms through Belmont and North Belmont, NC, with photographs of washed-out bridges and damaged streets.",
    "belmont-christmas": "Ride the Cason Street Christmas train and revisit school pageants, mill parties and parades in the Christmas archives of Belmont, North Carolina.",
    "gaston": "Trace Gaston County’s mill villages, railroad depots and downtown landmarks through old photographs, aerial views and local history from Belmont to Gastonia.",
    "gaston-cemeteries": "Search the Gaston County cemetery inventory by name, then follow maps, deed references and burial records to family plots and church graveyards.",
    "gaston-expanded-residential": "Browse an interactive map of 781 houses, cabins and bungalows in Gaston County, NC, with a searchable register and downloadable research data.",
    "gaston-research-leads": "Explore 23 Gaston County research leads, including the Wolfe dairy farm, Baker’s Mill Store and Hiram Masonic Lodge, with links to the records.",
    "residential-leads": "A yellow truck outlasts a house on Brown Drive. Compare six addresses in Google Street View and explore 98 Gaston County homes in Documented Decay.",
    "standing-sites": "Track the closure of Cook Literacy Model School and Bossong Hosiery Mills and plans for Firestone plants in Gastonia and Kings Mountain, NC.",
    "haunted": "Sixteen North Carolina stories from the Devil’s Tramping Ground to the Maco Light, told through newspaper clippings, court records and local accounts.",
    "dark-belmont": "Walk downtown Belmont, North Carolina, with a guide to ghost stories, true crime and local history drawn from maps, newspapers and court records.",
    "high-strangeness": "Follow North Carolina reports of strange lights, a silver object over Belmont, the legend of Knobby and the mysteries of the Devil’s Tramping Ground.",
    "aurora": "A photographic walk along Main Street to South Creek in Aurora, North Carolina, with notes on the Beaufort County waterfront.",
    "deep-time": "Explore North Carolina’s Indigenous history, stone tools, Ice Age mammals and Triassic fossils through maps, museum specimens and archaeological records.",
    "caves": "Locate caves and rock shelters in western North Carolina by comparing historical listings, county records and park maps.",
    "crowders-caves": "Search John B. Wilson’s Crowders Mountain cave index and trace local cave names and field notes in the Kings Mountain district.",
    "crowders-mines": "Follow the Wavy and Big Iron workings and other mines near Crowders Mountain through old prospect maps, survey drawings and location records.",
    "lithium-mines": "Compare four historic lithium mines along the tin-spodumene belt from Kings Mountain into Gaston, Lincoln and Cleveland counties.",
    "underground": "Explore buried infrastructure across North Carolina, from the Chatham County Big Hole to AT&T stations and underground communications routes.",
    "map-desk": "Compare historic maps and modern aerial photographs to trace vanished roads, former mill sites and old river crossings across North Carolina.",
    "infrastructure-atlas": "Explore North Carolina’s abandoned railways, orphaned bridges, former airfields and roads lost to reservoirs with historic maps and aerial photographs.",
    "NC-orphaned-infrastructure-guide": "A downloadable North Carolina field guide to severed railways, unfinished routes and lost crossings, with maps, aerials and links to original records.",
    "hollers": "Follow back roads into the narrow valleys of western North Carolina with an index of Appalachian hollers and links to road panoramas.",
    "towns": "Boardman lost 80.4% of its peak population. Compare 550 North Carolina municipalities, see how isolated 75 towns are and visit 20 Main Streets.",
    "populations": "Search 550 North Carolina towns by name and county. Compare census peaks with July 2025 estimates and sort 75 towns by development, nearby residents or drive time.",
    "counties": "Use the map or alphabetical directory to browse all 100 North Carolina counties and find town profiles, historic sites and infrastructure records.",
    "county-chatham": "Read about the red rain over New Hope Township in 1884 and explore Chatham County’s Triassic fossils, the Devil’s Tramping Ground and local towns.",
    "county-gaston": "Explore Gaston County, NC, from the North Belmont mill villages and Dallas Court Square to Crowders Mountain mines and the county’s cemetery atlas.",
    "places": "Look up North Carolina towns, historic properties and infrastructure by name in the alphabetical Carolina Fieldnotes place index.",
    "explore": "Browse abandoned places and local legends in North Carolina, with map links for each stop and a starting point in Gaston County.",
    "find": "Search Carolina Fieldnotes by street address, place name or subject, from Belmont’s mill villages to historic mines and forgotten roads.",
    "sources": "Find original research workbooks, maps, illustrated reports, archival collections and image credits for the North Carolina atlas.",
    "waterrock": "See Garrett Smathers’s October 1960 photograph looking west from the Waterrock Knob overlook on the Blue Ridge Parkway in North Carolina.",
    "events": "Browse upcoming events around Belmont, NC, including library talks, garden programs and downtown gatherings, by date, town and venue.",
    "field-station": "Explore the lighter side of Carolina Fieldnotes with postcards, local history games, seasonal stories and surprise finds from the atlas.",
    "arcade": "Play seasonal games inspired by North Carolina history, mountain postcards and the maps and photographs in Carolina Fieldnotes.",
    "lucky-dip": "Draw a surprise place, historic photograph or map from Carolina Fieldnotes and discover a corner of North Carolina’s history.",
    "holiday-parties": "Browse the Carolina Fieldnotes holiday calendar and preview the Field Station’s seasonal artwork, decorations and archive selections.",
    "install": "Learn how to add Carolina Fieldnotes to your phone’s home screen for quick access to the North Carolina research atlas.",
    "108-peach-orchard-photos": "Compare four street views of the 1930 bungalow at 108 Peach Orchard Road in Belmont, NC, as roadside growth gradually obscures its low roof.",
    "116-second-avenue-photos": "See how the roofline at 116 Second Avenue in Belmont, NC, gradually disappeared behind greenery in three dated street views.",
    "231-weaver-dairy-photos": "Compare the brick chimney and metal roof at 231 Weaver Dairy Road near Bessemer City, NC, across dated photographs and winter street views.",
    "4128-brown-drive-photos": "Follow the small gabled house at 4128 Brown Drive in Belmont, NC, from the June 2012 street view to the cleared site in December 2022.",
    "701-east-avenue-photos": "Compare three street views of the 1900 bungalow at 701 East Avenue in Belmont, NC, using its round gable vent and barred windows as landmarks.",
    "921-laye-st-photos": "See the 1925 cabin at 921 Laye Street in Belmont, NC, in August 2021 and compare the same site in May 2026 after its removal.",
    "bakers-mill-store-photos": "Trace the brick arch and old lettering at Baker’s Mill Company Store off Ray Street near Crowders Mountain in four photographic views.",
    "kress-gastonia-photos": "Compare four views of the S. H. Kress Department Store at 111 West Main Avenue in Gastonia, NC, from the furniture outlet to the surviving Kress sign.",
}
TITLES = {
    "jeepers-eastridge": "Jeepers! at Eastridge Mall · Python Pit in Gastonia, NC",
    "north-belmont": "North Belmont, NC · Gay Theatre, Stowe Spinning & the Mill Villages",
    "belmont-mansions": "29 N. Main St., Belmont, NC · The Stowe Compound & Other Mansions",
    "haunted": "Carolina Oddities · North Carolina Mysteries & Folklore",
    "infrastructure-atlas": "Infrastructure That Leads Nowhere · North Carolina Atlas",
}
# Use a photograph from the story when possible. Indexes share the atlas compass.
IMAGES = {
    "towns": "aulander.webp",
    "populations": "aulander.webp",
    "belmont-mansions": "belmont-mansions/stowe-compound-2023.webp",
    "north-belmont": "north-belmont/acme-1921.webp",
    "belmont-christmas": "north-belmont/cason-christmas-train-2015.webp",
    "haunted": "haunted/loray-1908.webp",
    "county-gaston": "north-belmont/acme-1921.webp",
    "county-chatham": "deep-time/chatham-aetosaur-ct.webp",
    "deep-time": "deep-time/giant-ground-sloth.jpg",
    "infrastructure-atlas": "belmont-storms/rail-washout.webp",
    "NC-orphaned-infrastructure-guide": "belmont-storms/rail-washout.webp",
    "lucky-dip": "app/icon-512.png",
    "install": "app/icon-512.png",
}


def series_description(page, body):
    if page.startswith("town-"):
        towns = re.findall(r"<h2>([^<]+)</h2>", body)
        label = unescape(towns[0] if len(towns) == 1 else f"{towns[0]} to {towns[-1]}")
        return f"{label}, North Carolina. Explore historical census counts, housing vacancy rates and July 2025 population estimates."
    if page.startswith("county-"):
        county = unescape(re.search(r"<h1>([^<]+)</h1>", body)[1])
        records = re.findall(r"<li><a [^>]*>([^<]+)</a>", body)
        if not records:
            return f"Check {county}’s current coverage in the North Carolina county index and follow the statewide infrastructure survey and atlas sources."
        names = []
        for record in records:
            if len(names) == 3 or len(", ".join(names + [record])) > 54:
                break
            names.append(unescape(record).removesuffix(", NC portion"))
        label = " and ".join(names) if len(names) < 3 else f"{names[0]}, {names[1]} and {names[2]}"
        return f"Explore {county}, North Carolina. Browse atlas records for {label} and local infrastructure."
    raise ValueError(f"Add a description for {page}")


def article_info(html):
    published = re.search(r'<meta property="article:published_time" content="([^"]+)"', html)[1]
    modified = re.search(r'<meta property="article:modified_time" content="([^"]+)"', html)[1]
    photos = re.findall(r'<img\b[^>]*src="(assets/[^"]+)"', html)
    return {"datePublished": published, "dateModified": modified, "image": [BASE + p for p in photos]}


def update(path):
    page = path.stem
    html = path.read_text()
    head, body = html.split("</head>", 1)
    # Replace only the generated block, leaving verification tags and inline SVG titles alone.
    head = re.sub(r"\n<!-- Atlas metadata -->.*?<!-- End atlas metadata -->", "", head, flags=re.S)
    title = unescape(re.search(r"<title>(.*?)</title>", head)[1])
    if page in TITLES:
        title = TITLES[page] + " · Carolina Fieldnotes"
    elif page.startswith("town-"):
        title = f"North Carolina Towns Starting with {page[-1].upper()} · Population & Housing"
    elif page.startswith("county-"):
        title = unescape(re.search(r"<h1>([^<]+)</h1>", body)[1]) + ", NC · Carolina Fieldnotes"
    head = re.sub(r"<title>.*?</title>", f"<title>{escape(title)}</title>", head, count=1)
    description = DESCRIPTIONS.get(page) or series_description(page, body)
    url = BASE if page == "index" else BASE + path.relative_to(ROOT).as_posix()
    image = re.search(r'<img\b[^>]*?src="/?assets/([^"]+\.(?:webp|jpe?g|png|avif|gif))"', body)
    asset = IMAGES.get(page, image[1] if image else "app/icon-512.png")
    if not (ROOT / "assets" / asset).is_file():
        raise FileNotFoundError(asset)
    og = {
        "title": title,
        "description": description,
        "type": "article" if page == "jeepers-eastridge" else "website",
        "url": url,
        "site_name": "Carolina Fieldnotes",
        "locale": "en_US",
        "image": BASE + "assets/" + asset,
    }
    if page in ("index", "jeepers-eastridge"):
        og["image:alt"] = unescape(re.search(r'<img\b[^>]*alt="([^"]+)"', body)[1])
    tags = [
        "<!-- Atlas metadata -->",
        f'<meta name="description" content="{escape(description)}">',
        f'<link rel="canonical" href="{url}">',
        *(f'<meta property="og:{key}" content="{escape(value)}">' for key, value in og.items()),
    ]
    if page == "jeepers-eastridge":
        organization = {"@type": "Organization", "name": "Carolina Fieldnotes", "url": BASE}
        article = {
            "@context": "https://schema.org",
            "@type": "Article",
            "mainEntityOfPage": url,
            "headline": TITLES[page],
            "description": description,
            "author": organization,
            "publisher": organization,
            **article_info(html),
        }
        tags.append('<script type="application/ld+json">' + json.dumps(
            article, indent=2, ensure_ascii=False) + '</script>')
    tags.append("<!-- End atlas metadata -->")
    head = head.replace("</title>", "</title>\n" + "\n".join(tags), 1)
    output = head + "</head>" + body
    if output != html:
        path.write_text(output)
    return url


def public_pages():
    return [p for p in ROOT.rglob("*.html")
            if not any(part.startswith((".", "_")) for part in p.relative_to(ROOT).parts)
            and not re.fullmatch(r"google[0-9a-f]+\.html", p.name)]


def write_sitemap():
    # New articles with hand-written metadata are also crawlable.
    urls = [BASE if p == ROOT / "index.html" else BASE + p.relative_to(ROOT).as_posix()
            for p in public_pages()]
    sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    image_ns = "http://www.google.com/schemas/sitemap-image/1.1"
    ET.register_namespace("image", image_ns)
    for url in sorted(urls):
        entry = ET.SubElement(sitemap, "url")
        ET.SubElement(entry, "loc").text = url
        if url == BASE + "jeepers-eastridge.html":
            info = article_info((ROOT / "jeepers-eastridge.html").read_text())
            ET.SubElement(entry, "lastmod").text = info["dateModified"]
            ET.SubElement(entry, "priority").text = "1.0"
            for src in info["image"]:
                image = ET.SubElement(entry, f"{{{image_ns}}}image")
                ET.SubElement(image, f"{{{image_ns}}}loc").text = src
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(ROOT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")


if __name__ == "__main__":
    for page in public_pages():
        update(page)
    write_sitemap()
