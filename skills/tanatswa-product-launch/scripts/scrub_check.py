"""Gate before zipping a product for sale: nothing private may ship inside it.

  python3 scrub_check.py <product folder or .zip>     # exit 1 and list every hit if anything is found

Checks every text file (and file names) for the owner's email, real name, store/product IDs, GitHub username and
Windows user paths, plus secrets (API keys, tokens) and stray OS/editor junk. Add patterns to PRIVATE as new ones appear.
"""
import sys, os, re, zipfile, io
PRIVATE = [
    r'you@example\.com', r'\bYourFirstName\b', r'\bYourSurname\b', r'your-github-username', r'C:\\\\?Users\\\\?yourname', r'/Users/yourname',   # put your own private details here
    r'payhip\.com/b/(?!example|TEMP|X{3,})[A-Za-z0-9]{4,}',   # a real product link (placeholders: exampleN, TEMPn, XXXXX)
    r'sk-[A-Za-z0-9_-]{20,}', r'ghp_[A-Za-z0-9]{20,}', r'AKIA[0-9A-Z]{16}', r'(?i)api[_-]?key\s*[:=]\s*["\']?[A-Za-z0-9_-]{16,}',
]
JUNK = re.compile(r'(^|/)(\.DS_Store|Thumbs\.db|desktop\.ini|__pycache__|\.env|\.git/|node_modules/|.*\.pyc$)')
TEXT = ('.md', '.txt', '.yml', '.yaml', '.json', '.py', '.js', '.mjs', '.html', '.css', '.csv', '.toml', '.sh', '.ps1', '.cfg', '.ini')

def files(src):
    if src.endswith('.zip'):
        z = zipfile.ZipFile(src)
        for n in z.namelist():
            if not n.endswith('/'): yield n, (lambda n=n: z.read(n))
    else:
        for d, _, fs in os.walk(src):
            for f in fs:
                p = os.path.join(d, f); yield os.path.relpath(p, src), (lambda p=p: open(p, 'rb').read())

hits = []
pats = [re.compile(p) for p in PRIVATE]
for name, read in files(sys.argv[1]):
    if JUNK.search(name.replace('\\', '/')): hits.append((name, 'junk file')); continue
    for p in pats:
        if p.search(name): hits.append((name, f'file name matches {p.pattern}'))
    if name.lower().endswith(TEXT):
        txt = read().decode('utf-8', 'ignore')
        for p in pats:
            for m in p.finditer(txt):
                line = txt.count('\n', 0, m.start()) + 1; hits.append((f'{name}:{line}', m.group(0)))
for h in hits: print('HIT', *h)
print('clean' if not hits else f'{len(hits)} hit(s): fix before zipping')
sys.exit(1 if hits else 0)
