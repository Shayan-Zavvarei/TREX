#!/usr/bin/env python3
"""Build the interactive T-REX booklet.

Reads  booklet/src/content.md  +  booklet/src/template.html
Writes booklet/full-with-images.html (older long version with PDF screenshots)

Content syntax (one construct per line):
  # Part title
  ## Section title {id=slug pages=12-15}
  ### Sub heading
  - bullet            1. ordered item
  !! note callout     ?? question / remark by the booklet's author
  [[fig p045]]        all figures extracted from PDF page 45
  [[widget name]]     interactive widget (implemented in template JS)
  [[anim name]]       animated setup (booklet/assets/anim.js)
  @@ text             editor note (my interpretation, not the booklet)
  Q: question | option | *correct option | option => explanation
  **bold**
Every image in assets/img that is not placed explicitly is appended to the
first section whose page range covers it, so no figure from the PDF is lost.
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BK = os.path.join(ROOT, 'booklet')
SRC = os.path.join(BK, 'src', 'content.md')
TPL = os.path.join(BK, 'src', 'template.html')
OUT = os.path.join(BK, 'full-with-images.html')
IMGDIR = os.path.join(BK, 'assets', 'img')

GLOSSARY_TERMS = [
    'Eng SL', 'Breakout Accept', 'Swap Level', 'Flag Limit', 'Room to Run',
    'ATR', 'TH', 'FTC', 'FTR', 'FTB', 'ETR', 'CTR', 'OTR', 'CBO', 'EBO', 'RTP',
    'QML', 'QM', 'TM', 'SO4', 'CP', 'MPL', 'SAR', 'FL', 'PAZ', 'RBR', 'DBD',
    'RBD', 'DBR', 'PRZ', 'FO', 'ERC', 'NRC', '2B', 'LQ',
]

PERSIAN_DIGITS = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')


def images_by_page():
    out = {}
    for f in sorted(os.listdir(IMGDIR)):
        m = re.match(r'p(\d{3})_(\d+)\.jpg$', f)
        if m:
            out.setdefault(int(m.group(1)), []).append(f)
    return out


def inline(text):
    """Escape, bold, isolate Latin runs, wrap glossary terms."""
    t = html.escape(text, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    term_re = '|'.join(re.escape(x) for x in sorted(GLOSSARY_TERMS, key=len, reverse=True))

    def latin(m):
        run = m.group(0)
        stripped = run.strip()
        core = re.sub(r'[\s.,:;()]+$', '', stripped)
        if re.fullmatch(term_re, core):
            tag = f'<abbr class="g" data-g="{core}" tabindex="0">{core}</abbr>'
            return run.replace(core, tag, 1)
        def g(mm):
            return f'<abbr class="g" data-g="{mm.group(0)}" tabindex="0">{mm.group(0)}</abbr>'
        inner = re.sub(rf'(?<![A-Za-z0-9])({term_re})(?![A-Za-z0-9])', g, run)
        tail = re.search(r'[\s.,:;=()\-]*$', inner).group(0)
        inner = inner[:len(inner) - len(tail)] if tail else inner
        return f'<bdi>{inner}</bdi>{tail}'

    # Latin runs: letters/digits plus internal spaces, dots, signs (not crossing tags)
    t = re.sub(r'(?<![<\w/="&-])[A-Za-z][A-Za-z0-9+\-./]*(?:[ ][A-Za-z0-9+\-=./]+)*', latin, t)
    return t


def parse(md):
    parts, cur_part, cur_sec = [], None, None
    for raw in md.splitlines():
        line = raw.rstrip()
        if line.startswith('# '):
            cur_part = {'title': line[2:].strip(), 'sections': []}
            parts.append(cur_part)
            continue
        m = re.match(r'## (.+?)\s*\{(.*)\}$', line)
        if m:
            attrs = dict(re.findall(r'(\w+)=([^\s}]+)', m.group(2)))
            a, b = (int(x) for x in attrs.get('pages', '0-0').split('-'))
            cur_sec = {'title': m.group(1).strip(), 'id': attrs['id'],
                       'pages': (a, b), 'blocks': [], 'figs': set()}
            cur_part['sections'].append(cur_sec)
            continue
        if cur_sec is None:
            continue
        cur_sec['blocks'].append(line)
        fm = re.match(r'\[\[fig p(\d{3})\]\]', line.strip())
        if fm:
            cur_sec['figs'].add(int(fm.group(1)))
    return parts


def fig_html(files, page):
    items = ''.join(
        f'<a class="fig" href="assets/img/{f}" data-page="{page}">'
        f'<img loading="lazy" src="assets/img/{f}" alt="تصویر صفحه‌ی {str(page).translate(PERSIAN_DIGITS)} جزوه"></a>'
        for f in files)
    cap = f'<figcaption>تصویر صفحه‌ی {str(page).translate(PERSIAN_DIGITS)} جزوه</figcaption>'
    return f'<figure class="figs">{items}{cap}</figure>'


def render_section(sec, imgs, quiz_counter):
    out, lst = [], None

    def close():
        nonlocal lst
        if lst:
            out.append(f'</{lst}>')
            lst = None

    for line in sec['blocks']:
        s = line.strip()
        if not s:
            close(); continue
        if s.startswith('- '):
            if lst != 'ul':
                close(); out.append('<ul>'); lst = 'ul'
            out.append(f'<li>{inline(s[2:])}</li>'); continue
        m = re.match(r'(\d+)\. (.+)', s)
        if m:
            if lst != 'ol':
                close(); out.append('<ol>'); lst = 'ol'
            out.append(f'<li>{inline(m.group(2))}</li>'); continue
        close()
        if s.startswith('### '):
            out.append(f'<h4>{inline(s[4:])}</h4>')
        elif s.startswith('!! '):
            out.append(f'<aside class="note"><b>نکته</b>{inline(s[3:])}</aside>')
        elif s.startswith('?? '):
            out.append(f'<aside class="author"><b>یادداشت نویسنده</b>{inline(s[3:])}</aside>')
        elif s.startswith('@@ '):
            out.append(f'<aside class="editor"><b>یادداشت ویراستار (برداشت، نه متن جزوه)</b>{inline(s[3:])}</aside>')
        elif s.startswith('[[anim '):
            out.append(f'<div class="anim" data-anim="{s[7:-2].strip()}"></div>')
        elif s.startswith('[[fig p'):
            p = int(s[7:10])
            if p in imgs:
                out.append(fig_html(imgs[p], p))
        elif s.startswith('[[widget '):
            name = s[9:-2].strip()
            out.append(f'<div class="widget" data-widget="{name}"></div>')
        elif s.startswith('Q: '):
            quiz_counter[0] += 1
            body, _, expl = s[3:].partition('=>')
            q, *opts = [x.strip() for x in body.split('|')]
            qid = f'q{quiz_counter[0]}'
            lis = ''.join(
                f'<button class="opt" data-ok="{1 if o.startswith("*") else 0}">{inline(o.lstrip("*"))}</button>'
                for o in opts)
            out.append(f'<div class="quiz" id="{qid}"><p class="qq"><b>خودآزمایی</b>{inline(q)}</p>'
                       f'<div class="opts">{lis}</div><p class="qe" hidden>{inline(expl.strip())}</p></div>')
        else:
            out.append(f'<p>{inline(s)}</p>')
    close()
    # remaining figures in this section's page range
    a, b = sec['pages']
    rest = [p for p in range(a, b + 1) if p in imgs and p not in sec['figs'] and not imgs.get(f'used{p}')]
    if rest:
        out.append('<details class="more"><summary>تصاویر دیگر این بخش از جزوه</summary>')
        for p in rest:
            out.append(fig_html(imgs[p], p))
        out.append('</details>')
    for p in list(sec['figs']) + rest:
        imgs[f'used{p}'] = True
    pa, pb = (str(x).translate(PERSIAN_DIGITS) for x in sec['pages'])
    src = f'<p class="src">منبع: صفحه‌ی {pa} تا {pb} جزوه</p>' if a != b else f'<p class="src">منبع: صفحه‌ی {pa} جزوه</p>'
    return '\n'.join(out) + src


def main():
    md = open(SRC, encoding='utf-8').read()
    imgs = images_by_page()
    parts = parse(md)
    quiz_counter = [0]
    nav, body = [], []
    for pi, part in enumerate(parts, 1):
        nav.append(f'<li class="part"><span>{inline(part["title"])}</span><ol>')
        body.append(f'<h2 class="part-title" id="part{pi}">{inline(part["title"])}</h2>')
        for sec in part['sections']:
            nav.append(f'<li><a href="#{sec["id"]}" data-sec="{sec["id"]}">{inline(sec["title"])}</a></li>')
            body.append(f'<section id="{sec["id"]}" class="sec"><header><h3>{inline(sec["title"])}</h3>'
                        f'<label class="done"><input type="checkbox" data-done="{sec["id"]}"> خواندم</label></header>'
                        f'{render_section(sec, imgs, quiz_counter)}</section>')
        nav.append('</ol></li>')
    used = {k for k in imgs if isinstance(k, str)}
    orphans = [p for p in imgs if isinstance(p, int) and f'used{p}' not in used]
    if orphans:
        print('WARNING pages with unplaced images:', orphans, file=sys.stderr)
    tpl = open(TPL, encoding='utf-8').read()
    out = tpl.replace('{{NAV}}', '\n'.join(nav)).replace('{{BODY}}', '\n'.join(body))
    open(OUT, 'w', encoding='utf-8').write(out)
    nfig = sum(len(v) for k, v in imgs.items() if isinstance(k, int))
    print(f'wrote {OUT}: {sum(len(p["sections"]) for p in parts)} sections, {nfig} images, {quiz_counter[0]} quizzes')


if __name__ == '__main__':
    main()
