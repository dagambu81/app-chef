"""Genera le varianti di colore dell'app. I verdi e i lime di style.css sono variabili --v-xxxxxx: qui si calcolano
le stesse tinte in ardesia, notte e vinaccia, a parita' di luminosita' (OKLCH), cosi' i contrasti restano quelli.
Uso: python3 strumenti/colori.py  (riscrive il blocco fra i segni COLORI in style.css)"""
import math, os, re
F = os.path.join(os.path.dirname(__file__), '../app/src/main/assets/www/style.css')
def oklch(h):
    f = lambda c: c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    r, g, b = [f(int(h[i:i+2], 16)/255) for i in (0, 2, 4)]
    l = (.4122214708*r+.5363325363*g+.0514459929*b)**(1/3); m = (.2119034982*r+.6806995451*g+.1073969566*b)**(1/3); s = (.0883024619*r+.2817188376*g+.6299787005*b)**(1/3)
    A = 1.9779984951*l-2.428592205*m+.4505937099*s; B = .0259040371*l+.7827717662*m-.808675766*s
    return .2104542553*l+.793617785*m-.0040720468*s, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360
def hexa(L, C, H):
    while True:
        a, b = C*math.cos(math.radians(H)), C*math.sin(math.radians(H))
        l, m, s = (L+.3963377774*a+.2158037573*b)**3, (L-.1055613458*a-.0638541728*b)**3, (L-.0894841775*a-1.291485548*b)**3
        q = [4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.707614701*s]
        if min(q) >= -.0005 and max(q) <= 1.0005 or C < .001: break
        C *= .95
    g = lambda c: 12.92*c if c <= .0031308 else 1.055*c**(1/2.4)-.055
    return ''.join('%02x' % round(255*min(1, max(0, g(min(1, max(0, c)))))) for c in q)
ORO = {'c8f250': 'e6c25a', 'dcff74': 'f5dc90', 'b9e63c': 'dcb348', '8fb52a': '9c7720'}
TINTE = {'ardesia': (222, lambda L, C: C*.36), 'notte': (256, lambda L, C: C*(.95 if L < .7 else .75)), 'vinaccia': (8, lambda L, C: C*(1.05 if L < .7 else .62))}
def cambia(h, t):
    if h[:6] in ORO: return ORO[h[:6]]+h[6:]
    L, C, _ = oklch(h[:6]); H, f = TINTE[t]
    return hexa(L, f(L, C), H)+h[6:]
if __name__ == '__main__':
    s = open(F, encoding='utf-8').read()
    V = sorted(set(re.findall(r'var\(--v-([0-9a-f]{6,8})\)', s)))
    righe = [':root{'+';'.join('--v-%s:#%s' % (h, h) for h in V)+';--v-o:16 50 38}']
    for t in TINTE:
        o = cambia('103226', t)
        righe.append('[data-colore=%s]{' % t+';'.join('--v-%s:#%s' % (h, cambia(h, t)) for h in V)+';--v-o:%d %d %d}' % tuple(int(o[i:i+2], 16) for i in (0, 2, 4)))
    blocco = '/* COLORI: generati da strumenti/colori.py */\n'+'\n'.join(righe)+'\n/* fine COLORI */\n'
    s = re.sub(r'/\* COLORI:.*?/\* fine COLORI \*/\n', '', s, flags=re.S)
    open(F, 'w', encoding='utf-8').write(blocco+s)
    print(len(V), 'tinte')
