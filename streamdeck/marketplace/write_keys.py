#!/usr/bin/env python3
"""Write every Stream Deck key image from keys.py into the plugin, checking each SVG strictly.

    python3 streamdeck/marketplace/write_keys.py
"""
import os
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from keys import KEYS, LOCKED, list_icon, send_selection_key, send_selection_icon  # noqa: E402

OUT = os.path.join(HERE, '..', 'com.tellieapp.tellie.sdPlugin', 'imgs', 'actions')


def write(folder, name, svg):
    ET.fromstring(svg)  # strict XML: fails on a repeated attribute, which Stream Deck would refuse
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    with open(os.path.join(OUT, folder, name), 'w') as f:
        f.write(svg)


for folder, (off, on, glyph) in KEYS.items():
    write(folder, 'key.svg', off)
    if on:
        write(folder, 'key-on.svg', on)
    write(folder, 'key-locked.svg', LOCKED[folder])
    write(folder, 'icon.svg', list_icon(glyph))
write('send-selection', 'key.svg', send_selection_key())
write('send-selection', 'icon.svg', send_selection_icon())
print('wrote', len(KEYS) + 1, 'keys')
