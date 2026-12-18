"""Tellie Stream Deck key art (144x144 SVG), written into the plugin by write_keys.py. Every attribute appears once per element:
Stream Deck's SVG reader rejects a file with a repeated attribute (browsers forgive it)."""
O = '#EE8A38'      # Tellie orange (sampled from the app icon)
G = '#30D158'      # the prompter's Listen green (SwiftUI .green, dark)
D = '#1A1A1C'; W = '#FFFFFF'; K = '#000000'; TAB = '#301700'

def sp(fg, w=8):
    return f'fill="none" stroke="{fg}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'

def key(body, bg=D, fg=W, locked=False):
    if locked:
        fg = '#6E6E73'
    lock = ('<g transform="translate(104 100)"><rect x="0" y="12" width="28" height="22" rx="5" fill="#8E8E93"/>'
            '<path d="M6 12V7a8 8 0 0 1 16 0v5" fill="none" stroke="#8E8E93" stroke-width="4"/></g>') if locked else ''
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">'
            f'<rect width="144" height="144" fill="{bg}"/>' + body(fg) + lock + '</svg>')

def play(fg):  return f'<path d="M54 38v68l56-34z" fill="{fg}" stroke="{fg}" stroke-width="6" stroke-linejoin="round"/>'
def pause(fg): return f'<rect x="46" y="38" width="18" height="68" rx="5" fill="{fg}"/><rect x="80" y="38" width="18" height="68" rx="5" fill="{fg}"/>'
def mic(fg):
    return (f'<rect x="58" y="26" width="28" height="52" rx="14" fill="{fg}"/>'
            f'<path d="M44 68a28 28 0 0 0 56 0M72 96v14M58 112h28" {sp(fg)}/>')
def top(fg):
    return f'<path d="M38 34h68M72 112V58M50 80l22-22 22 22" {sp(fg)}/>'
def unpin_glyph(fg):
    # like the prompter's Detach button: a window with an arrow leaving it to the right
    return (f'<path d="M78 34H44a12 12 0 0 0-12 12v52a12 12 0 0 0 12 12h34" {sp(fg)}/>'
            f'<path d="M60 72h56M98 54l18 18-18 18" {sp(fg)}/>')
def pin_glyph(fg):
    # like the prompter's pin (shown tilted when it floats): click to pin it back in the notch
    return ('<g transform="rotate(45 72 72)">'
            f'<path d="M56 30h32l-4 8v22l12 12v6H48v-6l12-12V38z" fill="{fg}" stroke="{fg}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="M72 78v36" {sp(fg, 7)}/></g>')
def ear(fg):
    return (f'<path d="M50 60a26 26 0 0 1 52 0c0 16-14 20-14 34a14 14 0 0 1-26 8" {sp(fg)}/>'
            f'<path d="M64 62a12 12 0 0 1 24 0c0 8-8 10-8 16" {sp(fg, 7)}/>')
def tellie_mark(tile, tab, bars):
    # the Tellie app icon: rounded tile, dark tab at the top, one wide bar and three short ones
    def f(_fg):
        return (f'<rect x="26" y="26" width="92" height="92" rx="24" fill="{tile}"/>'
                f'<rect x="54" y="26" width="36" height="12" rx="4" fill="{tab}"/>'
                f'<rect x="40" y="50" width="64" height="12" rx="6" fill="{bars}"/>'
                f'<rect x="52" y="70" width="40" height="9" rx="4.5" fill="{bars}"/>'
                f'<rect x="52" y="86" width="40" height="9" rx="4.5" fill="{bars}"/>'
                f'<rect x="52" y="102" width="40" height="9" rx="4.5" fill="{bars}" opacity="0.7"/>')
    return f

def notch_key(inner, below):
    n = f'<path d="M24 0h96v34a20 20 0 0 1-20 20H44a20 20 0 0 1-20-20z" fill="{K}" stroke="{O}" stroke-width="3"/>'
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">'
            f'<rect width="144" height="144" fill="{D}"/>' + n + inner +
            f'<g fill="none" stroke="{W}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">{below}</g></svg>')

# name: (off key, on key or None, list-icon glyph)
KEYS = {
    'play-pause':    (key(play), key(pause, bg=O, fg=D), play),
    'voice-follow':  (key(mic), key(mic, bg=G, fg=K), mic),
    'top':           (key(top), None, top),
    'show-prompter': (key(tellie_mark(O, TAB, W)), key(tellie_mark(W, TAB, O), bg=O), None),
    'unpin':         (key(unpin_glyph), key(pin_glyph, bg=O, fg=D), unpin_glyph),
    'nudge':         (key(ear, fg=O), None, ear),
}
LOCKED = {
    'play-pause': key(play, locked=True), 'voice-follow': key(mic, locked=True), 'top': key(top, locked=True),
    'show-prompter': key(tellie_mark('#3A3A3C', '#1A1A1C', '#6E6E73'), locked=True),
    'unpin': key(unpin_glyph, locked=True), 'nudge': key(ear, locked=True),
}

def list_icon(glyph):
    """20x20 white-on-transparent icon for Stream Deck's actions list."""
    if glyph is None:   # Show Prompter: the Tellie mark as a white outline
        body = (f'<rect x="26" y="26" width="92" height="92" rx="24" {sp(W, 12)}/>'
                f'<path d="M44 62h56M56 84h32" {sp(W, 12)}/>')
    else:
        body = glyph(W).replace('stroke-width="8"', 'stroke-width="12"').replace('stroke-width="7"', 'stroke-width="11"')
    return '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 144 144">' + body + '</svg>'

def chevrons(up):
    def f(fg):
        d = ('M44 84l28-28 28 28M44 112l28-28 28 28' if up else 'M44 32l28 28 28-28M44 60l28 28 28-28')
        return f'<path d="{d}" {sp(fg, 9)}/>'
    return f
def size_glyph(plus):
    def f(fg):
        a = f'<path d="M30 112L58 34h4l28 78M40 86h40" {sp(fg, 9)}/>'
        sign = 'M100 64h28M114 50v28' if plus else 'M100 64h28'
        return a + f'<path d="{sign}" {sp(fg, 8)}/>'
    return f
def send_selection_key():
    # notch family (free): text with a highlighted selection, going up into the notch
    inner = (f'<g stroke="{W}" stroke-width="5" stroke-linecap="round"><path d="M46 20h52M52 34h40"/></g>')
    below = ''
    n = f'<path d="M24 0h96v34a20 20 0 0 1-20 20H44a20 20 0 0 1-20-20z" fill="{K}" stroke="{O}" stroke-width="3"/>'
    sel = (f'<rect x="34" y="84" width="76" height="26" rx="6" fill="{O}" opacity="0.9"/>'
           f'<path d="M44 97h56" stroke="{K}" stroke-width="6" stroke-linecap="round"/>'
           f'<path d="M72 78V62M62 70l10-10 10 10" {sp(W, 6)}/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">'
            f'<rect width="144" height="144" fill="{D}"/>' + n + inner + sel + '</svg>')
KEYS.update({
    'faster':  (key(chevrons(True)), None, chevrons(True)),
    'slower':  (key(chevrons(False)), None, chevrons(False)),
    'bigger':  (key(size_glyph(True)), None, size_glyph(True)),
    'smaller': (key(size_glyph(False)), None, size_glyph(False)),
})
LOCKED.update({n: key(KEYS[n][2], locked=True) for n in ['faster', 'slower', 'bigger', 'smaller']})
def send_selection_icon():
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 144 144">'
            f'<rect x="26" y="70" width="92" height="40" rx="10" {sp(W, 11)}/><path d="M72 50V14M54 32l18-18 18 18" {sp(W, 12)}/></svg>')

def skip(forward):
    # media-style skip: triangle with a bar, for jumping between sections
    def f(fg):
        if forward:
            return (f'<path d="M40 40v64l52-32z" fill="{fg}" stroke="{fg}" stroke-width="6" stroke-linejoin="round"/>'
                    f'<rect x="96" y="38" width="12" height="68" rx="4" fill="{fg}"/>')
        return (f'<path d="M104 40v64L52 72z" fill="{fg}" stroke="{fg}" stroke-width="6" stroke-linejoin="round"/>'
                f'<rect x="36" y="38" width="12" height="68" rx="4" fill="{fg}"/>')
    return f
def doc(forward):
    # a page with lines, and an arrow to the next or previous one
    def f(fg):
        page = (f'<path d="M34 24h40l20 20v76H34z" {sp(fg, 7)}/>'
                f'<path d="M46 62h32M46 78h32M46 94h22" {sp(fg, 6)}/>')
        g = page + f'<path d="M96 84h28M112 70l14 14-14 14" {sp(fg, 8)}/>'
        # previous = the same drawing mirrored: arrow on the left, pointing left
        return g if forward else f'<g transform="translate(144 0) scale(-1 1)">{g}</g>'
    return f
KEYS.update({
    'next-section':      (key(skip(True)), None, skip(True)),
    'previous-section':  (key(skip(False)), None, skip(False)),
    'next-document':     (key(doc(True)), None, doc(True)),
    'previous-document': (key(doc(False)), None, doc(False)),
})
LOCKED.update({n: key(KEYS[n][2], locked=True) for n in ['next-section', 'previous-section', 'next-document', 'previous-document']})
