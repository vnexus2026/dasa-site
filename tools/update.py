"""每天從 YouTube 抓 Dasa 的教學影片和訂閱數，寫回網頁。
用法：python tools/update.py          抓資料並更新
      python tools/update.py render   只用現有資料重畫
抓不到或數量異常時沿用上次的資料，不會把頁面清空。"""
import html, json, os, re, sys, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH = 'https://www.youtube.com/@ApexDasa'
# 名稱、說明、播放清單、標題關鍵字（沒放進清單也會抓到）、橫式影片
SERIES = [
    ('class', 'APEX 小教室', '觀念先弄懂，槍法才有用', ['PLA6xc9SDrmzfdvnjKM7eV0HTT8iZdxlsl'], None),
    ('fast', '頂獵速成班', '照順序看，一課一個重點', ['PLA6xc9SDrmzfCzjaqsV6y-04g_p2HDZ7U'], r'頂獵速成班'),
    ('rat', '老六點位', '躲好，等人自己走過來', ['PLA6xc9SDrmzftJfJ-D0frgwPWCycpIg_P'], r'老六點位'),
    ('path', '頂獵密道', '別人不知道的路，走起來最安心', [], r'頂獵密道'),
    ('hero', '全角色幹話教學', '一句幹話教你玩一隻角色', ['PLA6xc9SDrmzdmXVNsriMFwuPoSvzYGgZF'], None),
    ('tilt', '讓敵人隊友躁起來的一百式', '不一定會贏，但對面一定很躁', ['PLA6xc9SDrmzffXRb6XMsPAa1pZ5lOURjH'], r'躁起來的一百式'),
    ('all', '教學大補帖', '武器、走位、技能，想到就翻一下', ['PLA6xc9SDrmzdm7uXwDZ2aBW6awvenfpfX', 'PLA6xc9SDrmzet5wW4dIJXMy30R_cB4UIW'], None),
]
OPLIST = 'PLA6xc9SDrmzeiCfGR_dEkNpf0ral0P0yZ'  # Dasa直播開場OP
DATA = os.path.join(ROOT, 'data', 'youtube.json')
E = lambda t: html.escape(t, quote=True)

def load():
    try: return json.load(open(DATA, encoding='utf-8'))
    except Exception: return {'series': {}, 'subs': 20500}

def fetch(old):
    import yt_dlp
    opt = {'extract_flat': 'in_playlist', 'quiet': True, 'ignoreerrors': True, 'extractor_args': {'youtube': {'lang': ['zh-TW']}, 'youtubetab': {'skip': ['authcheck']}}}
    def grab(url, lang='zh-TW'):
        opt['extractor_args']['youtube']['lang'] = [lang]
        with yt_dlp.YoutubeDL(opt) as y: r = y.extract_info(url, download=False) or {}
        out = []
        for e in r.get('entries') or []:
            if e and e.get('title') and not re.match(r'\[(Private|Deleted)', e['title']):
                out.append({'id': e['id'], 't': e['title'], 'v': e.get('view_count'), 's': e.get('duration'), 'short': '/shorts/' in (e.get('url') or '')})
        return out, r
    new = {'series': {}, 'subs': old.get('subs', 20500)}
    tabs = []
    for tab in ('shorts', 'videos'):
        got, info = grab(f'{CH}/{tab}'); print(tab, len(got))
        for g in got: g['short'] = tab == 'shorts'
        tabs += got
        if info.get('channel_follower_count'): new['subs'] = info['channel_follower_count']
    if not tabs: raise SystemExit('頻道抓不到，這次先不更新')
    known = {v['id']: v for v in tabs}
    for key, name, _, lists, pat in SERIES:
        was = {v['id']: v for v in old['series'].get(key, [])}; got = []
        for p in lists:
            try: got += grab('https://www.youtube.com/playlist?list=' + p)[0]
            except Exception as x: print('清單失敗', p, x)
        if len(got) < len(was) * .5: got = list(was.values()) + got
        if pat: got += [v for v in tabs if re.search(pat, v['t'])] + (list(was.values()) if not lists else [])
        others = [q for k2, _, _, _, q in SERIES if q and k2 != key]
        got = [v for v in got if (pat and re.search(pat, v['t'])) or not any(re.search(q, v['t']) for q in others)]
        seen, out = set(), []
        for v in got:
            if v['id'] in seen: continue
            seen.add(v['id']); o, k = was.get(v['id'], {}), known.get(v['id'], {})
            v = {**v, 'v': k.get('v') or v.get('v') or o.get('v'), 's': v.get('s') or k.get('s') or o.get('s')}
            v['short'] = bool(k['short'] if k else v['short'] or o.get('short') or (v['s'] or 999) <= 60)
            out.append(v)
        if key == 'fast': out.sort(key=lambda v: '一二三四五六七八九十'.find((re.search(r'第(.)課', v['t']) or ['', '十'])[1]))
        new['series'][key] = out; print(name, len(out))
    try: ops = grab('https://www.youtube.com/playlist?list=' + OPLIST)[0]
    except Exception as x: print('OP 清單失敗', x); ops = []
    new['op'] = pick_op(old.get('op') or {'n': 9, 'id': 'hE6eaTwBVek'}, ops, tabs)
    print('最新 OP', new['op'])
    return new

def pick_op(cur, ops, tabs):
    """一集一集往上加。清單外的影片標題要是「OP10｜…Dasa」或「【開台白給OP10】」，避免抓到航海王卡包 OP15"""
    n = lambda t: int((re.match(r'\s*(?:【開台白給)?OP\s*0*(\d{1,3})(?!\d)', t) or [0, 0])[1])
    own = [v for v in tabs if re.match(r'\s*(OP\s*\d+\s*[｜|]|【開台白給OP)', v['t']) and 'Dasa' in v['t'] and not re.search('航海王|海賊王|卡|抽|包', v['t'])]
    while True:
        hit = next((v for v in ops + own if n(v['t']) == cur['n'] + 1), None)
        if not hit: return cur
        cur = {'n': cur['n'] + 1, 'id': hit['id']}

def op(data, root=ROOT):
    """首頁「觀看最新OP」按鈕：集數比現在大才換"""
    o = data.get('op') or {}; p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read()
    m = re.search(r'data-op="(\d+)" href="https://www\.youtube\.com/watch\?v=[\w-]{11}"', s)
    if m and o.get('id') and o['n'] > int(m[1]): open(p, 'w', encoding='utf-8').write(s.replace(m[0], f'data-op="{o["n"]}" href="https://www.youtube.com/watch?v={o["id"]}"'))

def clean(t, key=''):
    if key in ('fast', 'rat', 'path', 'tilt'): t = re.sub(r'^\s*【[^】]*】\s*', '', t) or t
    t = re.sub(r'[#＃]\S+', '', t); t = re.sub(r'[｜|]\s*(APEX)?\s*(新手)?教學\s*$', '', t.strip())
    return re.sub(r'\s+', ' ', t).strip(' ｜|-－') or 'Dasa 教學'
CN = {c: i for i, c in enumerate('零一二三四五六七八九')}
def num(t):
    if t.isdigit(): return int(t)
    a, x, b = t.partition('十')
    return (CN.get(a, 1) if x else 0) * 10 + CN.get(b if x else a, 0)
def split(t, key):
    """把「老六點位第18集－斜坡老六」拆成集數 18 和「斜坡老六」"""
    m = re.search(r'第\s*([0-9零一二三四五六七八九十]+)\s*[集式課]\s*[xX－–—-]?\s*', t)
    if m and key in ('fast', 'rat', 'path', 'tilt'): return num(m[1]), t[m.end():].strip() or t
    m = re.search(r'EP\s*0*(\d+)', t)
    return (int(m[1]) if m else 0), t
def views(n): return '' if not n else f'{n/10000:.1f}'.replace('.0', '') + ' 萬觀看' if n >= 10000 else f'{n:,} 觀看'

def render(data, root=ROOT):
    page = os.path.join(root, 'apex', 'index.html'); s = open(page, encoding='utf-8').read()
    used, secs, nav, items = set(), [], [], []
    for key, name, note, _, _ in SERIES:
        vs = [v for v in data['series'].get(key, []) if v['id'] not in used]
        if not vs: continue
        used |= {v['id'] for v in vs}; nav.append(f'<a href="#{key}">{E(name)}<small>{len(vs)}</small></a>'); body = ''
        for wide in (True, False):
            g = [v for v in vs if v['short'] != wide]
            if not g: continue
            cards = ''
            for v in g:
                t = clean(v['t'], key); u = ('https://www.youtube.com/shorts/' if v['short'] else 'https://www.youtube.com/watch?v=') + v['id']; items.append((t, u))
                pic = f"https://i.ytimg.com/vi/{v['id']}/" + ('oar2.jpg' if v['short'] else 'mqdefault.jpg')
                ep, st = split(t, key); plate = f'<i class="ep num">{ep}</i>' if ep else ''
                cards += f'<a href="{u}" data-v="{v["id"]}" title="{E(t)}" target="_blank" rel="noopener"><span class="th"><img src="{pic}" loading="lazy" alt=""></span>{plate}<b>{E(st)}</b><small>{views(v.get("v"))}</small></a>\n'
            lim = 9 if wide else 15 if len(g) >= 15 else 12
            body += f'<div class="vids{" w" if wide else " big" if len(g) >= 15 else ""}">\n{cards}</div>' + (f'<button class="btn more" type="button">看全部 {len(g)} 支</button>' if len(g) > lim else '') + '\n'
        secs.append(f'<section class="ser" id="{key}"><div class="wrap"><div class="sh"><div><h2>{E(name)}</h2><p class="sub">{E(note)}</p></div><span class="tot"><b class="num">{len(vs)}</b> 支</span></div>\n{body}</div></section>')
    block = f'<nav class="jump" aria-label="教學分類"><div class="wrap">{"".join(nav)}</div></nav>\n' + '\n'.join(secs) + '\n'
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Dasa 的 APEX 教學影片', 'numberOfItems': len(items), 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': t, 'url': u} for i, (t, u) in enumerate(items)]}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    new = re.sub(r'<!--AUTO:list-->.*?<!--/AUTO:list-->', lambda m: f'<!--AUTO:list-->\n{block}<script type="application/ld+json">{ld}</script>\n<!--/AUTO:list-->', s, flags=re.S)
    if new != s: open(page, 'w', encoding='utf-8').write(new)
    return new != s, len(items)

def subs(a, b, root=ROOT):
    a, b = a // 100 * 100, b // 100 * 100
    if a == b: return
    for d, _, fs in os.walk(root):
        if '.git' in d: continue
        for f in fs:
            if f in ('index.html', 'llms.txt'):
                p = os.path.join(d, f); s = open(p, encoding='utf-8').read(); n = s.replace(f'{a:,}', f'{b:,}').replace(f'"userInteractionCount":{a},', f'"userInteractionCount":{b},')
                if n != s: open(p, 'w', encoding='utf-8').write(n)

if __name__ == '__main__':
    old = load()
    if 'render' in sys.argv: print(render(old)); sys.exit()
    new = fetch(old); subs(old.get('subs', 20500), new['subs'])
    os.makedirs(os.path.dirname(DATA), exist_ok=True); json.dump(new, open(DATA, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    op(new); changed, n = render(new); print('影片', n, '訂閱', new['subs'], '有更新' if changed else '沒有變化')
    if [v['id'] for k in new['series'].values() for v in k] != [v['id'] for k in old['series'].values() for v in k]:
        p = os.path.join(ROOT, 'sitemap.xml'); s = open(p).read()
        open(p, 'w').write(re.sub(r'(/apex/</loc><lastmod>)[\d-]+', r'\g<1>' + datetime.date.today().isoformat(), s))
