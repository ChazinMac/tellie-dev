#!/usr/bin/env python3
"""Render the Elgato Marketplace art for the Tellie Stream Deck plugin.

    python3 streamdeck/marketplace/build.py

Writes thumbnail.png and gallery-*.png (each 1920 x 960 PNG, Elgato's size for the thumbnail and gallery) beside this file.
Each card is an HTML page in src/ styled by src/cards.css and rendered by headless Chrome. The screenshots in src/assets
are real Tellie captures from tellieapp.com; notch-stream-view.jpg is the same capture with the prompter removed, which is
what screen capture sees.
"""
import os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

KEYS = {
    'send': ('key-send-clipboard.svg', 'Send'),
    'pulse': ('key-pulse.svg', 'Pulse'),
    'clear': ('key-clear.svg', 'Clear'),
}


def deck(layout, press=None, scale=1.0):
    """layout: 15 entries, each a KEYS name or None for a blank key."""
    cells = []
    for name in layout:
        if name is None:
            cells.append('<div class="key"></div>')
        else:
            img, label = KEYS[name]
            cls = 'key on press' if name == press else 'key on'
            cells.append(f'<div class="{cls}"><img src="assets/{img}" alt=""><span>{label}</span></div>')
    return (f'<div class="deck" style="transform:scale({scale});transform-origin:top left">'
            f'<div class="keys">{"".join(cells)}</div></div>')


def ico(d):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" '
            f'stroke-linejoin="round">{d}</svg>')


HOTKEYS = {
    'play': (ico('<path d="M5 5v14l9-7z"/><path d="M17 5v14M21 5v14"/>'), 'Play', '\u2318\u21e7P'),
    'listen': (ico('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'), 'Listen', '\u2318\u21e7M'),
    'top': (ico('<path d="M5 4h14M12 20V8M6.5 13.5 12 8l5.5 5.5"/>'), 'Top', '\u2318\u21e7R'),
    'show': (ico('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), 'Show', '\u2318\u21e7E'),
    'next': (ico('<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>'), 'Next words', 'F8'),
    'phrase': (ico('<path d="M5 7h5v5c0 3-2 5-4.5 5.5M14 7h5v5c0 3-2 5-4.5 5.5"/>'), 'Key phrase', 'F9'),
    'again': (ico('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4h4"/>'), 'Again', 'F7'),
}


def deck_mixed(layout, press=None, scale=1.0):
    """Like deck(), but entries may also be HOTKEYS names (icon, title and shortcut drawn on the key)."""
    cells = []
    for name in layout:
        cls = 'key on press' if name == press else 'key on'
        if name is None:
            cells.append('<div class="key"></div>')
        elif name in KEYS:
            img, label = KEYS[name]
            cells.append(f'<div class="{cls}"><img src="assets/{img}" alt=""><span>{label}</span></div>')
        else:
            svg, label, sc = HOTKEYS[name]
            cells.append(f'<div class="{cls} hk"><i class="bar"></i>{svg}<span>{label}</span><small>{sc}</small></div>')
    return (f'<div class="deck" style="transform:scale({scale});transform-origin:top left">'
            f'<div class="keys">{"".join(cells)}</div></div>')


ROW = [None] * 15
TOP3 = ['send', 'pulse', 'clear'] + [None] * 12
MID3 = [None] * 5 + [None, 'send', 'pulse', 'clear', None] + [None] * 5

ICON_PULSE = '<svg viewBox="0 0 24 24" fill="none" stroke="#f5a052" stroke-width="1.8" stroke-linejoin="round"><path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z"/></svg>'


def page(body, extra_css=''):
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="cards.css">
<style>{extra_css}</style></head><body><div class="card"><div class="glow"></div>{body}</div></body></html>'''


CARDS = {}

# Thumbnail: the whole idea at a glance (a key press, the script in the notch).
CARDS['thumbnail'] = page(f'''
<div style="position:absolute;left:110px;top:118px;width:760px">
  <div class="brand"><img src="assets/app-icon.png" alt=""><b>Tellie</b></div>
  <h1 class="head" style="margin-top:70px;font-size:100px">Press a key.<br><em>It's in the notch.</em></h1>
  <p class="sub">The Mac teleprompter that listens, now on your Stream Deck.</p>
</div>
<div style="position:absolute;right:96px;top:64px;width:880px">
  <div class="screen"><img src="assets/notch-prompter.jpg" alt="" style="margin-top:-2px"><div class="cam"></div></div>
</div>
<div style="position:absolute;left:1000px;top:470px">{deck(TOP3, press='send', scale=0.8)}</div>
''')

# Gallery 1: ad-libbing (the Voice Follow prompter keeps your place) + Marcus.
CARDS['gallery-1-ad-lib'] = page(f'''
<div style="position:absolute;left:110px;top:250px;width:800px">
  <p class="eb">The teleprompter that listens</p>
  <h1 class="head">Ad-lib freely.<br><em>Tellie keeps up.</em></h1>
  <p class="sub" style="max-width:760px">It scrolls as you speak, holds still while you riff, and picks up the moment you come back to your words.</p>
</div>
<div style="position:absolute;right:100px;top:150px;width:900px">
  <div style="border-radius:28px;overflow:hidden;box-shadow:0 40px 90px -40px rgba(0,0,0,.6)"><img src="assets/ad-lib-prompter.jpg" alt="" style="display:block;width:100%"></div>
  <blockquote class="quote" style="margin-top:56px;max-width:900px">&ldquo;It has replaced the built-in Elgato prompter app since yours actually listens to my words and also lets me speak more freely in between the scripted sentences.&rdquo;<cite><b>Marcus</b>, Online educator</cite></blockquote>
</div>
''')

# Gallery 2: invisibility (what you see vs what the stream sees).
CARDS['gallery-2-invisible'] = page(f'''
<div style="position:absolute;left:110px;top:92px;width:1700px">
  <p class="eb">Invisible on stream</p>
  <h1 class="head">Unseen on stream. <em>macOS hides it.</em></h1>
</div>
<div style="position:absolute;left:110px;top:400px;width:820px">
  <div class="screen"><img src="assets/notch-prompter.jpg" alt=""><div class="cam"></div></div>
  <span class="tag" style="left:0;top:-58px;background:#1d1d1f;color:#fff">You see</span>
</div>
<div style="position:absolute;right:110px;top:416px;width:820px">
  <div class="capture"><img src="assets/notch-stream-view.jpg" alt=""><span class="live"><i></i>LIVE</span></div>
  <span class="tag" style="left:0;top:-74px">Your stream sees</span>
</div>
<p class="sub" style="position:absolute;left:110px;top:278px;margin:0;max-width:1500px">Your script stays out of OBS, Zoom and every screen recording, so viewers see you looking at them.</p>
''')

# Gallery 3: the three keys and the notch Pulse.
CARDS['gallery-3-keys'] = page(f'''
<div style="position:absolute;left:110px;top:104px;width:820px">
  <p class="eb">Stream Deck plugin</p>
  <h1 class="head">One press.<br><em>It's in your notch.</em></h1>
  <div style="margin-top:60px;display:grid;gap:30px">
    <div class="sub" style="margin:0"><b style="color:#1d1d1f">Send</b> parks your copied talking points in the notch.</div>
    <div class="sub" style="margin:0"><b style="color:#1d1d1f">Pulse</b> posts a status line you choose, such as &ldquo;Live in 5.&rdquo;</div>
    <div class="sub" style="margin:0"><b style="color:#1d1d1f">Clear</b> wipes the notch between segments.</div>
  </div>
</div>
<div style="position:absolute;right:150px;top:70px;display:flex;flex-direction:column;align-items:center">
  <div class="roster">
    <div class="row">{ICON_PULSE}<div><div class="src">Stream Deck</div><div class="txt">Live in 5</div></div></div>
    <div class="row">{ICON_PULSE}<div><div class="src">Stream Deck</div><div class="txt">Poll is open</div></div><span class="arrow">&#8599;</span></div>
    <div class="row">{ICON_PULSE}<div><div class="src">Stream Deck</div><div class="txt">Next: Q&amp;A</div></div></div>
  </div>
  <div style="margin-top:70px">{deck(MID3, press='pulse', scale=1.0)}</div>
</div>
''')

# Gallery 4: Tellie's global shortcuts on keys, via Stream Deck's built-in Hotkey action, Nudge included.
FULL = ['send', 'pulse', 'clear', None, None,
        'play', 'listen', 'top', 'show', None,
        'next', 'phrase', 'again', None, None]
CARDS['gallery-4-hotkeys'] = page(f'''
<div style="position:absolute;left:110px;top:150px;width:840px">
  <p class="eb">Every shortcut on a key</p>
  <h1 class="head">Play, pause, listen.<br><em>All a tap away.</em></h1>
  <p class="sub">Tellie's shortcuts work from any app, so Stream Deck's built-in Hotkey action runs the prompter while you stay on camera.</p>
  <p class="sub" style="margin-top:26px;max-width:880px">With Nudge, tap to hear your next words.</p>
  <p class="fine">Nudge is part of Tellie Pro.</p>
</div>
<div style="position:absolute;left:1010px;top:200px">{deck_mixed(FULL, press='next', scale=1.1)}</div>
''', '''.hk svg{position:absolute;left:37px;top:24px;width:44px;height:44px}
.hk .bar{position:absolute;left:39px;top:9px;width:40px;height:5px;border-radius:3px;background:#9B6AAB}
.hk span{bottom:28px;font-size:16px}
.hk small{position:absolute;left:0;right:0;bottom:9px;text-align:center;font-size:15px;font-weight:600;color:#a1a1a6}
.fine{font-size:24px;color:#6e6e73;margin-top:30px}''')


def render(name, html):
    src = os.path.join(SRC, f'_render-{name}.html')
    out = os.path.join(HERE, f'{name}.png')
    with open(src, 'w') as f:
        f.write(html)
    try:
        subprocess.run([CHROME, '--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--window-size=1920,960', '--virtual-time-budget=2000', '--screenshot=' + out, 'file://' + src],
                       check=True, capture_output=True)
    finally:
        os.remove(src)
    print('wrote', out)


if __name__ == '__main__':
    for n, h in CARDS.items():
        render(n, h)
