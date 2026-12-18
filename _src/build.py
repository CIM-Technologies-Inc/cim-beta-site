import re, html, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from content import CHAPTERS

def esc(s): return html.escape(s, quote=False)

def md(s):
    s = esc(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    s = re.sub(r"\[\[(.+?)\|(.+?)\]\]", r'<a class="xref" href="#\1">\2</a>', s)
    return s

RIBBON = [
 ("Tile and Paint Tools", [("Show Palette","palette"),("Account","account"),("Pattern","pattern"),("Stagger","pattern"),("Create Array","create-array"),("Layout Control","layout-control"),("Tile Control","tile-control"),("Tile System","tile-system"),("Paint System","paint-system")]),
 ("Region Tools", [("Crop","crop"),("Clear Split","clear-split"),("Merge","merge"),("Make Bare","make-bare")]),
 ("Copy / Paste", [("Copy","copy-paste"),("Select","copy-paste"),("Paste","copy-paste")]),
 ("Schedules", [("Create Schedules","schedules"),("Refresh Schedules","schedules")]),
 ("Cornice Tools", [("Pick Ceiling","pick-ceiling"),("Adjust Length","adjust-length"),("Adjust Height","adjust-height")]),
]

def ribbon_map():
    out = ['<div class="rmap" role="group" aria-label="CIM Tools ribbon map"><div class="rtab">CIM Tools</div><div class="rpanels">']
    for name, btns in RIBBON:
        out.append('<div class="rpanel"><div class="rbtns">')
        for b, a in btns:
            out.append(f'<a class="rbtn" href="#{a}">{esc(b)}</a>')
        out.append(f'</div><div class="rname">{esc(name)}</div></div>')
    out.append('</div></div>')
    return "".join(out)

def feature(f, n):
    h = [f'<article class="feature" id="{f["id"]}" data-search="{esc(f["title"]+" "+f["what"]+" "+f["tag"]).lower()}">']
    h.append(f'<header><h3><a class="anchor" href="#{f["id"]}" aria-label="Link to this section">#</a>{esc(f["title"])}</h3><span class="where-tag">{esc(f["tag"])}</span></header>')
    h.append(f'<p class="what"><span class="lbl">What it is for</span>{md(f["what"])}</p>')
    h.append(f'<p class="find"><span class="lbl">Where to find it</span>{md(f["where"])}</p>')
    if f.get("raw") == "RIBBONMAP":
        h.append(ribbon_map())
    if f["before"]:
        h.append('<div class="before"><h4>Before you start</h4><ul>' + "".join(f"<li>{md(x)}</li>" for x in f["before"]) + '</ul></div>')
    h.append('<h4>How to use it</h4><ol class="steps">' + "".join(f"<li>{md(x)}</li>" for x in f["steps"]) + '</ol>')
    h.append(f'<div class="callout expect"><strong>You should see</strong><p>{md(f["expect"])}</p></div>')
    if f["tips"]:
        h.append('<div class="callout tips"><strong>Good to know</strong><ul>' + "".join(f"<li>{md(x)}</li>" for x in f["tips"]) + '</ul></div>')
    if f["watch"]:
        h.append('<div class="callout warn"><strong>Watch out</strong><ul>' + "".join(f"<li>{md(x)}</li>" for x in f["watch"]) + '</ul></div>')
    if f["test"]:
        h.append('<div class="callout beta"><strong>Beta testers: please check and report</strong><ul>' + "".join(f"<li>{md(x)}</li>" for x in f["test"]) + '</ul></div>')
    h.append('</article>')
    return "".join(h)

QUICK = """
<section class="chapter" id="quickstart" data-search="quick start first run five minutes">
<h2>Quick start: your first 10 minutes</h2>
<p class="chintro">Follow these seven steps once. Everything else in this manual builds on them.</p>
<ol class="qs">
<li><strong>Install and open.</strong> Install the package we sent with Revit closed. Open a <em>copy</em> of a project. Find the <strong>CIM Tools</strong> tab. <a class="xref" href="#requirements">Details</a></li>
<li><strong>Sign in.</strong> Click <strong>Account</strong> and sign in. <a class="xref" href="#account">Details</a></li>
<li><strong>Open the palette.</strong> Click <strong>Show Palette</strong> and find a tile product. <a class="xref" href="#palette">Details</a></li>
<li><strong>Drag a tile onto a floor.</strong> Release it on the floor and wait for the tiles. <a class="xref" href="#drop-tile">Details</a></li>
<li><strong>Change the look.</strong> Try a different <strong>Pattern</strong>, then open <strong>Layout Control</strong> to set the origin and angle. <a class="xref" href="#pattern">Pattern</a> &middot; <a class="xref" href="#layout-control">Layout Control</a></li>
<li><strong>Read the quantities.</strong> Click <strong>Tile System</strong>, check the layers, <strong>Save to array</strong>, then <strong>Create Schedules</strong>. <a class="xref" href="#tile-system">Tile System</a> &middot; <a class="xref" href="#schedules">Schedules</a></li>
<li><strong>Paint a wall.</strong> Click <strong>Paint System</strong>, click a wall, drag a paint product onto the first section, tick <em>Apply this color</em> and click <strong>Apply</strong>. <a class="xref" href="#paint-system">Details</a></li>
</ol>
<div class="callout beta"><strong>Then tell us</strong><p>What was confusing, what broke and what you expected. See <a class="xref" href="#report">How to report a problem</a>.</p></div>
</section>
"""

HOWTO = """
<section class="chapter" id="howto" data-search="how to read this manual structure">
<h2>How this manual works</h2>
<p class="chintro">Every feature uses the same layout, so you can scan quickly.</p>
<div class="legend">
 <div><span class="lbl">What it is for</span> The purpose, in one or two sentences.</div>
 <div><span class="lbl">Where to find it</span> The ribbon panel and button.</div>
 <div><strong>Before you start</strong> What must be true first.</div>
 <div><strong>How to use it</strong> Numbered steps.</div>
 <div class="callout expect" style="margin:0"><strong>You should see</strong> The expected result, so you know it worked.</div>
 <div class="callout tips" style="margin:0"><strong>Good to know</strong> Tips and behavior that can surprise you.</div>
 <div class="callout warn" style="margin:0"><strong>Watch out</strong> Limits and things to avoid.</div>
 <div class="callout beta" style="margin:0"><strong>Beta testers</strong> What we most want you to check and report.</div>
</div>
<p>Use the search box on the left to find a word, and click any button name in the ribbon map to jump to its section. This manual describes the pre-beta build, and screens may differ slightly from yours. If they do, that is useful feedback.</p>
</section>
"""

def build():
    nav = ['<a class="navlink" href="#quickstart">Quick start</a>','<a class="navlink" href="#howto">How this manual works</a>']
    body = [HOWTO, QUICK]
    n = 0
    for c in CHAPTERS:
        nav.append(f'<div class="navgroup">{esc(c["title"])}</div>')
        body.append(f'<section class="chapter" id="ch-{c["id"]}"><h2>{esc(c["title"])}</h2><p class="chintro">{md(c["intro"])}</p>')
        for f in c["features"]:
            n += 1
            nav.append(f'<a class="navlink sub" href="#{f["id"]}" data-search="{esc(f["title"]+" "+f["tag"]+" "+f["what"]).lower()}">{esc(f["title"])}</a>')
            body.append(feature(f, n))
        for kind, data in c["blocks"]:
            if kind == "glossary":
                nav.append('<a class="navlink sub" href="#glossary">Glossary</a>')
                body.append('<div id="glossary"><h3>Glossary</h3><dl class="gloss">' + "".join(f"<dt>{esc(t)}</dt><dd>{md(d)}</dd>" for t, d in data) + '</dl></div>')
            if kind == "faq":
                nav.append('<a class="navlink sub" href="#faq">Common problems</a>')
                body.append('<div id="faq"><h3>Common problems</h3>' + "".join(f"<details><summary>{esc(q)}</summary><p>{md(a)}</p></details>" for q, a in data) + '</div>')
            if kind == "report":
                nav.append('<a class="navlink sub" href="#report">How to report a problem</a>')
                body.append('<div id="report"><h3>How to report a problem</h3><ul class="tick">' + "".join(f"<li>{md(x)}</li>" for x in data) + '</ul></div>')
        body.append('</section>')
    tpl = open(os.path.join(os.path.dirname(__file__), "manual_template.html"), encoding="utf-8").read()
    out = tpl.replace("{{NAV}}", "\n".join(nav)).replace("{{BODY}}", "\n".join(body)).replace("{{COUNT}}", str(n))
    open(os.path.join(os.path.dirname(__file__), "..", "manual.html"), "w", encoding="utf-8").write(out)
    print("features:", n)

build()
