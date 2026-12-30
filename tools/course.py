"""Build the three rescue charts, audit the pickup windows and pack a game."""
import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HZ = 120
# (seconds, kind, altitude). Rafts sit at sea level. Each can be reached
# from a safe band without flying through the eye of a thundercloud.
LEGS = [
    ('Sunset Bay', 16, 425, 38, [
        (1.35, 'balloon', 381), (3.35, 'raft', 704),
        (4.7, 'balloon', 455), (5.6, 'crate', 315),
        (6.7, 'cell', 213), (8.1, 'raft', 704), (9.05, 'balloon', 427),
        (10.3, 'cell', 554), (10.4, 'balloon', 252),
        (11.8, 'crate', 302), (13.95, 'raft', 704), (14.9, 'balloon', 359)]),
    ('Crosswind Sound', 17, 514, 117, [
        (1.7, 'cell', 315), (2.9, 'raft', 704), (3.8, 'balloon', 469),
        (4.65, 'cell', 505), (4.6, 'crate', 239),
        (6.85, 'raft', 704), (7.4, 'cell', 301), (8.45, 'balloon', 416),
        (9.35, 'cell', 575), (9.35, 'balloon', 294), (10.98, 'raft', 704),
        (11.1, 'crate', 211), (12.48, 'cell', 375), (13.02, 'balloon', 580),
        (14.1, 'cell', 205), (15.6, 'raft', 704)]),
    ('The Eyewall', 18, 610, 166, [
        (1.2, 'crate', 266), (1.95, 'cell', 338), (2.65, 'raft', 704),
        (3.66, 'balloon', 331), (4.18, 'cell', 562), (4.68, 'balloon', 190),
        (5.96, 'raft', 704), (6.2, 'cell', 229), (7.15, 'cell', 409),
        (7.35, 'crate', 585), (8.48, 'balloon', 298), (9.3, 'raft', 704),
        (10.6, 'cell', 539), (10.67, 'crate', 210),
        (11.5, 'balloon', 377), (12.36, 'raft', 704), (12.55, 'cell', 240),
        (13.56, 'cell', 469), (14.0, 'balloon', 202), (14.95, 'cell', 296),
        (15.75, 'balloon', 414), (16.8, 'raft', 704)])
]


def verify(stages):
    if len(stages) != 3:
        raise ValueError('Expected three fronts')
    for stage, (_, seconds, speed, wind, entries) in enumerate(stages):
        rafts = [s for s, kind, _ in entries if kind == 'raft']
        if len(rafts) != stage + 3 or speed > 650 or wind >= 200:
            raise ValueError('Bad rescue count or flight envelope')
        for sec, kind, y in entries:
            if sec < 1 or sec > seconds - 1 or not 130 <= y <= 705:
                raise ValueError('Object outside active route')
            if kind == 'cell' and y > 370 and min(abs(sec - r) for r in rafts) < .78:
                raise ValueError('Blocked approach')
        if any(b - a < 2.8 for a, b in zip(rafts, rafts[1:])):
            raise ValueError('Cable cannot reset')


def build():
    verify(LEGS)
    legs = []
    for name, secs, speed, wind, entries in LEGS:
        legs.append(dict(name=name, ticks=HZ * secs, speed=speed, wind=wind,
                         events=[[round(s * HZ), key, y] for s, key, y in entries]))
    config = dict(hz=HZ, legs=legs, total=sum(leg['ticks'] for leg in legs))
    text = 'const TRACK=' + json.dumps(config, separators=(',', ':')) + ';\n'
    (ROOT / "course.js").write_text(text + 'if(typeof module!=="undefined") module.exports=TRACK;\n')
    return config


def release():
    page = (ROOT / 'index.html').read_text()
    for name in ('BlackItalic', 'Bold'):
        filename = f'fonts/BarlowCondensed-{name}.ttf'
        page = page.replace(filename,
                            'data:font/ttf;base64,' + base64.b64encode((ROOT / filename).read_bytes()).decode())
    page = re.sub('<script src="([a-z]+[.]js)"></script>',
                  lambda m: '<script>\n' + (ROOT / m[1]).read_text() + '\n</script>', page)
    notices = (ROOT / 'LICENSE').read_text() + '\n' + (ROOT / 'fonts/OFL.txt').read_text()
    page = page.replace('</body>', '<!--\n' + notices + '\n-->\n</body>')
    if '<script src' in page or 'url(fonts/' in page:
        raise ValueError('Release contains unresolved files')
    out = ROOT / 'release'
    out.mkdir(exist_ok=True)
    (out / "Gatewake.html").write_text(page)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--release', action='store_true')
    print('Course checked, seconds of flight', build()['total'] / HZ)
    if parser.parse_args().release:
        release()
