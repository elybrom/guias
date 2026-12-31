#!/usr/bin/env python3
"""Actualiza únicamente la ortografía de Reina-Valera 1909 y verifica cada versículo.
Uso: python3 tools/normalizar_rv1909.py [--check] [--ebible ruta_o_archivo_vpl]
"""
import argparse, collections, glob, json, os, re, shutil, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "devocionales", "biblia", "rv1909-original")
DST = os.path.join(ROOT, "devocionales", "biblia", "rv1909")
WORD = re.compile(r"[^\W\d_]+", re.UNICODE)

# Lista revisada: solo cambios de tilde. No incluye nombres propios.
MAP = {
 "á":"a", "é":"e", "ó":"o", "ú":"u",
 "fué":"fue", "fuí":"fui", "dió":"dio", "vió":"vio", "dí":"di", "ví":"vi",
 "pié":"pie", "piés":"pies", "fé":"fe",
 "crió":"crio", "fió":"fio", "guió":"guio", "rió":"rio", "rióse":"riose",
 "há":"ha", "tí":"ti", "sólo":"solo",
 "éste":"este", "ésta":"esta", "éstos":"estos", "éstas":"estas",
 "ése":"ese", "ésa":"esa", "ésos":"esos", "ésas":"esas",
 "aquél":"aquel", "aquélla":"aquella", "aquéllos":"aquellos",
 "aquéllas":"aquellas", "aquéllo":"aquello",
 # Verbos con pronombres enclíticos acentuados según las reglas generales.
 "fuése":"fuese", "fuéle":"fuele", "fuéles":"fueles", "fuélos":"fuelos",
 "dióla":"diola", "diólas":"diolas", "dióle":"diole", "dióles":"dioles",
 "diólo":"diolo", "diólos":"diolos", "dióme":"diome", "diónos":"dionos",
 "dióse":"diose",
 "vióla":"viola", "viólo":"violo", "viólos":"violos", "vióme":"viome",
 "díla":"dila", "díle":"dile", "díles":"diles", "dílo":"dilo",
 "díte":"dite", "dínos":"dinos", "déle":"dele", "dése":"dese",
 # Se conservan las esdrújulas: díjole, dícele, fuéronse, vínose.
}
for w in """huída huídas huído rehuído constituído restituída restituídas instruídos
contribuído destruído distribuído restituído excluído fluído instruído destruídos
disminuído restituídos excluídos constituídos atribuído derruído concluído
destruídas destruída disminuídos instruída constituída""".split():
    MAP[w] = w.replace("uí", "ui")

# Conservar inscripciones y expresiones enfáticas no iniciales podría cambiar el énfasis;
# se normalizan todas las palabras en mayúsculas para que la voz no las deletree.
PROPER_EXTRA = {"achab","ain","aleph","caph","cheth","coph","daleth","gimel","jah","jod",
 "he","vau","zain","teth","lamed","mem","nun","samech","pe","tzade","tzaddi","resh","shin","tau",
 "shamma","mene","tekel","upharsin","beth"}
COMMON_FORCE = {"el","la","los","las","de","del","al","en","y","a","o","e","que","no","si"}

def strip_accents(s):
    # Conserva ñ y ü: cambiarlas sí alteraría la palabra.
    out=[]
    for c in s:
        if c in "ñÑüÜ":
            out.append(c)
        else:
            out.extend(x for x in unicodedata.normalize("NFD",c) if not unicodedata.combining(x))
    return "".join(out)

def files(folder):
    return [f for f in sorted(glob.glob(os.path.join(folder,"*.json"))) if os.path.basename(f)!="index.json"]

def load(f):
    with open(f,encoding="utf-8") as h: return json.load(h)

def save(f,d,template=None):
    text=json.dumps(d,ensure_ascii=False,separators=(",",":"))
    if template is not None:
        raw=open(template,encoding="utf-8").read()
        old=json.loads(raw)
        for opts in [{"ensure_ascii":False},{"ensure_ascii":False,"indent":1},{"ensure_ascii":False,"indent":2},
                     {"ensure_ascii":False,"separators":(",",":")},{"ensure_ascii":True},
                     {"ensure_ascii":True,"separators":(",",":")}]:
            candidate=json.dumps(old,**opts)
            if candidate==raw.rstrip("\n"):
                text=json.dumps(d,**opts);break
        if raw.endswith("\n"): text+="\n"
    with open(f,"w",encoding="utf-8") as h:h.write(text)

def corpus_stats(folder):
    low=collections.Counter(); midcap=collections.Counter(); cap=collections.Counter()
    forms=collections.defaultdict(collections.Counter)
    for f in files(folder):
        for ch in load(f)["capitulos"]:
            for t in ch:
                t=t or ""
                for m in WORD.finditer(t):
                    w=m.group()
                    if w.isupper(): continue
                    forms[strip_accents(w.lower())][w.lower()] += 1
                    if w[0].islower(): low[w.lower()] += 1
                    else:
                        cap[w.lower()] += 1
                        before=t[:m.start()].rstrip()
                        if before and before[-1] not in ".!?:[¿¡(":
                            midcap[w.lower()] += 1
    return low,midcap,cap,forms

def make_normalizer(stats):
    low,midcap,cap,forms=stats
    def proper(w):
        k=w.lower()
        if k in PROPER_EXTRA and not low[k]: return True
        if k in COMMON_FORCE: return False
        return midcap[k] >= 2 and midcap[k] > low[k]*2 or (low[k]==0 and cap[k]>0)

    def sentence_start(t,pos):
        before=t[:pos].rstrip(" \t[¿¡(")
        if not before: return True
        return before[-1] in ".!?:;"

    def normalize(t):
        if not t: return t
        def repl(m):
            w=m.group(); k=w.lower()
            is_upper=len(w)>1 and w.isupper()
            if is_upper:
                base=k
                # Algunas inscripciones omitían tildes en mayúsculas.
                opts=forms.get(strip_accents(k))
                if k in ("jesus","judios"):
                    base={"jesus":"jesús","judios":"judíos"}[k]
                elif k in ("oigate",):
                    base="oígate"
                elif k in ("oid","oidme"):
                    base={"oid":"oíd","oidme":"oídme"}[k]
                isprop=proper(base)
                if not isprop and base in ("dios",): isprop=True
                if base in MAP and not isprop: base=MAP[base]
                if isprop or sentence_start(t,m.start()):
                    return base[:1].upper()+base[1:]
                return base
            # Una palabra mayúscula de una letra con tilde sólo ocurre como Á/É/Ó/Ú.
            if k in MAP:
                if k in ("ó",):
                    left=t[:m.start()].rstrip(); right=t[m.end():].lstrip()
                    if left and right and left[-1].isdigit() and right[0].isdigit():
                        return w
                # Las palabras de la lista son palabras comunes. Si el corpus indica
                # que una forma es nombre propio, no se toca.
                if w[0].isupper() and len(w)>1 and proper(w):
                    return w
                out=MAP[k]
                if w[0].isupper(): out=out[:1].upper()+out[1:]
                return out
            return w
        return WORD.sub(repl,t)
    return normalize

def verify(norm=None):
    errors=[]; count=0; changed=0
    changes=collections.Counter()
    src=files(SRC)
    if {os.path.basename(x) for x in src}!={os.path.basename(x) for x in files(DST)}:
        errors.append("La lista de libros no coincide")
    for f in src:
        name=os.path.basename(f); a=load(f); b=load(os.path.join(DST,name))
        if {k:v for k,v in a.items() if k!="capitulos"}!={k:v for k,v in b.items() if k!="capitulos"}:
            errors.append(name+": metadatos distintos")
        if len(a["capitulos"])!=len(b["capitulos"]):
            errors.append(name+": número de capítulos distinto");continue
        for ci,(ca,cb) in enumerate(zip(a["capitulos"],b["capitulos"])):
            if len(ca)!=len(cb):
                errors.append(f"{name} {ci+1}: número de versículos distinto");continue
            for vi,(x,y) in enumerate(zip(ca,cb)):
                count+=1; ref=f"{name} {ci+1}:{vi+1}"
                if x==y:
                    continue
                changed+=1
                if len(x)!=len(y) or strip_accents(x).lower()!=strip_accents(y).lower():
                    errors.append(ref+": cambió el contenido");continue
                for ma in WORD.finditer(x):
                    ow=ma.group(); nw=y[ma.start():ma.end()]
                    if ow==nw: continue
                    changes[(ow,nw)] += 1
                    upper=len(ow)>1 and ow.isupper()
                    # Fuera de mayúsculas iniciales, sólo se permiten las entradas revisadas.
                    if not upper:
                        allowed=MAP.get(ow.lower())
                        if allowed is None or nw.lower()!=allowed or ow[0].isupper()!=nw[0].isupper():
                            errors.append(f"{ref}: cambio no permitido {ow} → {nw}")
                # Puntuación y espacios idénticos.
                if WORD.sub("",x)!=WORD.sub("",y):
                    errors.append(ref+": cambió la puntuación")
    return count,changed,changes,errors

SAMPLES=[("1-samuel",14,6),("salmos",23,1),("juan",3,16),("rut",1,16),("genesis",1,1),
 ("genesis",1,3),("exodo",20,3),("jueces",6,14),("1-samuel",13,14),("2-samuel",22,2),
 ("proverbios",3,5),("isaias",41,10),("mateo",5,3),("lucas",2,11),("romanos",8,28),
 ("apocalipsis",17,5)]

def check_ebible(path):
    idx=load(os.path.join(DST,"index.json"))["libros"]
    chapters=collections.defaultdict(dict)
    with open(path,encoding="utf-8-sig") as h:
        for line in h:
            m=re.match(r"^([A-Z0-9]{3}) (\d+):(\d+) ?(.*)$",line.rstrip("\r\n"))
            if m:
                chapters[m.group(1)][(int(m.group(2)),int(m.group(3)))]=m.group(4)
    codes=list(chapters)
    if len(codes)!=len(idx):
        raise SystemExit(f"eBible: {len(codes)} libros; esperados {len(idx)}")
    norm=make_normalizer(corpus_stats(SRC))
    bad=0
    for slug,c,v in SAMPLES:
        i=next(i for i,b in enumerate(idx) if b["slug"]==slug)
        source=chapters[codes[i]].get((c,v))
        orig=load(os.path.join(SRC,slug+".json"))["capitulos"][c-1][v-1]
        new=load(os.path.join(DST,slug+".json"))["capitulos"][c-1][v-1]
        clean=lambda s: re.sub(r"\s+"," ",unicodedata.normalize("NFC",s or "")).strip()
        ok=clean(source)==clean(orig) and new==norm(orig)
        bad += not ok
        print(("OK " if ok else "DIFERENCIA ")+f"{idx[i]['libro']} {c}:{v}")
        if not ok or (slug,c,v) in SAMPLES[:6]:
            print("  eBible:",source);print("  actual:",new)
    return bad

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--check",action="store_true")
    ap.add_argument("--ebible")
    ap.add_argument("--report")
    args=ap.parse_args()
    if not os.path.isdir(SRC):
        if args.check: raise SystemExit("Falta la copia original")
        os.makedirs(SRC)
        for f in files(DST): shutil.copy2(f,os.path.join(SRC,os.path.basename(f)))
    norm=make_normalizer(corpus_stats(SRC))
    if not args.check:
        for f in files(SRC):
            dest=os.path.join(DST,os.path.basename(f))
            d=load(f)
            d["capitulos"]=[[norm(t) for t in ch] for ch in d["capitulos"]]
            save(dest,d,f)
    count,changed,changes,errors=verify()
    print(f"{len(files(SRC))} libros; {count} versículos comparados; {changed} actualizados; {len(errors)} errores.")
    if args.report:
        with open(args.report,"w",encoding="utf-8") as h:
            for (a,b),n in changes.most_common():h.write(f"{n}\t{a}\t{b}\n")
    for e in errors[:30]:print(e,file=sys.stderr)
    bad=check_ebible(args.ebible) if args.ebible else 0
    if errors or bad:sys.exit(1)

if __name__=="__main__":main()
