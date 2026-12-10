#!/usr/bin/env python3
"""Build the animated TREX booklet as ONE self-contained HTML file.

Reads  booklet/src/core.md, booklet/src/template2.html (CSS, glossary, widgets), booklet/src/js/*.js
Writes booklet/index.html   (no external files: JS, CSS and fonts are inlined)

core.md syntax: # part, ## title {id=.. pages=a-b}, - bullet, 1. item, | table |, !! note,
@@ editor note, [[anim id]], [[widget name]], Q: q | opt | *right | opt => why, **bold**.
The build fails if a section has no animation/widget or if any <img> would be emitted.
"""
import base64, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_booklet import inline, PERSIAN_DIGITS  # same glossary + Latin isolation

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BK = os.path.join(ROOT, 'booklet')
SRC = os.path.join(BK, 'src', 'core.md')
TPL = os.path.join(BK, 'src', 'template2.html')
JS = [os.path.join(BK, 'src', 'js', f) for f in ('engine.js', 'scenes-core.js', 'scenes-setups.js')]
OUT = os.path.join(BK, 'index.html')
FONTS = os.path.join(BK, 'assets', 'fonts')
fa = lambda x: str(x).translate(PERSIAN_DIGITS)


def parse(md):
    parts, sec = [], None
    for raw in md.splitlines():
        line = raw.rstrip()
        if line.startswith('# '):
            parts.append({'title': line[2:].strip(), 'sections': []}); continue
        m = re.match(r'## (.+?)\s*\{(.*)\}$', line)
        if m:
            at = dict(re.findall(r'(\w+)=([^\s}]+)', m.group(2)))
            a, b = (int(x) for x in at['pages'].split('-'))
            sec = {'title': m.group(1).strip(), 'id': at['id'], 'pages': (a, b), 'blocks': []}
            parts[-1]['sections'].append(sec); continue
        if sec is not None:
            sec['blocks'].append(line)
    return parts


def render(sec, qn):
    out, lst, tbl = [], None, []

    def close():
        nonlocal lst, tbl
        if lst:
            out.append(f'</{lst}>'); lst = None
        if tbl:
            rows = [r for r in tbl if not re.fullmatch(r'\|[\s|:-]+\|', r)]
            cells = [[c.strip() for c in r.strip('|').split('|')] for r in rows]
            h = ''.join(f'<th>{inline(c)}</th>' for c in cells[0])
            b = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in cells[1:])
            out.append(f'<table class="rt"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'); tbl = []

    visuals = 0
    for line in sec['blocks']:
        s = line.strip()
        if not s:
            close(); continue
        if s.startswith('|'):
            if lst: close()
            tbl.append(s); continue
        if s.startswith('- '):
            if lst != 'ul':
                close(); out.append('<ul class="rules">'); lst = 'ul'
            out.append(f'<li>{inline(s[2:])}</li>'); continue
        m = re.match(r'(\d+)\. (.+)', s)
        if m:
            if lst != 'ol':
                close(); out.append('<ol class="rules">'); lst = 'ol'
            out.append(f'<li>{inline(m.group(2))}</li>'); continue
        close()
        if s.startswith('!! '):
            out.append(f'<aside class="note"><b>نکته</b>{inline(s[3:])}</aside>')
        elif s.startswith('@@ '):
            out.append(f'<aside class="editor"><b>یادداشت ویراستار (برداشت، نه متن جزوه)</b>{inline(s[3:])}</aside>')
        elif s.startswith('[[anim '):
            out.append(f'<div class="anim" data-anim="{s[7:-2].strip()}"></div>'); visuals += 1
        elif s.startswith('[[widget '):
            out.append(f'<div class="widget" data-widget="{s[9:-2].strip()}"></div>'); visuals += 1
        elif s.startswith('Q: '):
            qn[0] += 1
            body, _, expl = s[3:].partition('=>')
            q, *opts = [x.strip() for x in body.split('|')]
            bt = ''.join(f'<button class="opt" data-ok="{1 if o.startswith("*") else 0}">{inline(o.lstrip("*"))}</button>' for o in opts)
            out.append(f'<div class="quiz"><p class="qq"><b>خودآزمایی</b>{inline(q)}</p><div class="opts">{bt}</div><p class="qe" hidden>{inline(expl.strip())}</p></div>')
        else:
            out.append(f'<p>{inline(s)}</p>')
    close()
    if not visuals:
        sys.exit(f'ERROR: section {sec["id"]} has no animation or widget')
    if not out[0].startswith(('<div class="anim"', '<div class="widget"')):
        sys.exit(f'ERROR: section {sec["id"]} must start with a visual')
    return '\n'.join(out)


def font_face():
    css = []
    for f, w in (('Regular', '100 500'), ('Bold', '600 900')):
        b64 = base64.b64encode(open(os.path.join(FONTS, f'Vazirmatn-{f}.ttf'), 'rb').read()).decode()
        css.append(f'@font-face{{font-family:"Vazirmatn";src:url(data:font/ttf;base64,{b64}) format("truetype");font-weight:{w};font-display:swap}}')
    return '\n'.join(css)


def main():
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'check_scenes.js')], capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode:
        sys.exit('ERROR: scene check failed')
    parts = parse(open(SRC, encoding='utf-8').read())
    qn = [0]; nav, body, anims = [], [], []
    for pi, part in enumerate(parts, 1):
        nav.append(f'<li class="part"><span>{inline(part["title"])}</span><ol>')
        body.append(f'<h2 class="part-title" id="part{pi}">{inline(part["title"])}</h2>')
        for sec in part['sections']:
            a, b = sec['pages']
            pg = f'ص {fa(a)}' if a == b else f'ص {fa(a)} تا {fa(b)}'
            nav.append(f'<li><a href="#{sec["id"]}" data-sec="{sec["id"]}">{inline(sec["title"])}</a></li>')
            html_ = render(sec, qn)
            anims += re.findall(r'data-anim="([^"]+)"', html_)
            body.append(f'<section id="{sec["id"]}" class="sec"><header><h3>{inline(sec["title"])}</h3><span class="cite">{pg}</span>'
                        f'<label class="done"><input type="checkbox" data-done="{sec["id"]}"> خواندم</label></header>{html_}</section>')
        nav.append('</ol></li>')
    tpl = open(TPL, encoding='utf-8').read()
    js = '\n'.join(open(f, encoding='utf-8').read() for f in JS)
    out = (tpl.replace('{{FONTS}}', font_face()).replace('{{NAV}}', '\n'.join(nav)).replace('{{BODY}}', '\n'.join(body))
           .replace('{{ENGINE}}', js.replace('</script', '<\\/script')))
    if '<img' in out:
        sys.exit('ERROR: <img> found; this booklet must not use screenshots')
    if 'assets/' in out:
        sys.exit('ERROR: external asset reference found; output must be self-contained')
    open(OUT, 'w', encoding='utf-8').write(out)
    nsec = sum(len(p['sections']) for p in parts)
    print(f'wrote {OUT}: {nsec} sections, {len(anims)} animation blocks ({len(set(anims))} distinct), {qn[0]} quizzes, {os.path.getsize(OUT)//1024} KB')


if __name__ == '__main__':
    main()
