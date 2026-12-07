import os, sys
from fontTools import subset

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
chars = set()
for dirpath, _, files in os.walk(os.path.join(root, 'src')):
    for f in files:
        if f.endswith(('.jsx', '.js', '.css')):
            chars.update(open(os.path.join(dirpath, f), encoding='utf-8').read())
chars.update(open(os.path.join(root, 'index.html'), encoding='utf-8').read())
chars.update('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
             '，。！？；：「」『』（）《》〈〉【】・—–…％×÷＋－＝≠≥≤〜~↻←→↑↓⇄∞§¶†‡•·'
             ' !"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}')
text = ''.join(sorted(chars))
tmp = os.path.join(root, 'scripts', '_chars.txt')
open(tmp, 'w', encoding='utf-8').write(text)

outdir = os.path.join(root, 'src', 'assets', 'fonts')
os.makedirs(outdir, exist_ok=True)
for name in ('NotoSansTC', 'NotoSerifTC'):
    src = os.path.join(root, 'fonts-src', f'{name}.ttf')
    dst = os.path.join(outdir, f'{name}-subset.woff2')
    subset.main([
        src, f'--text-file={tmp}', '--flavor=woff2', f'--output-file={dst}',
        '--layout-features=*', '--no-hinting', '--name-IDs=', '--notdef-outline',
    ])
    print(name, '->', os.path.getsize(dst), 'bytes')
print('unique chars:', len(chars))