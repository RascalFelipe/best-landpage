"""SVG symbols shared by the hero demonstrations."""
ICONS = {
    'calendar': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18m-13 5h3"/>',
    'track': '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 12h2c4 0 3-7 8-7M9 12c4 0 3 7 8 7"/>',
    'group': '<circle cx="9" cy="9" r="3"/><path d="M3 20v-2c0-3 3-5 6-5s6 2 6 5v2M16 6a3 3 0 0 1 0 6m2 2c2 1 3 2 3 5"/>',
    'pulse': '<path d="M2 13h5l3-8 4 14 3-8 2 2h3"/>',
    'cards': '<rect x="6" y="8" width="15" height="12" rx="2"/><path d="m16 5-10-1a2 2 0 0 0-2 2L3 15m7-3h7m-7 4h4"/>',
    'sound': '<path d="M11 5 6 9H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
    'arrow': '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    'check': '<path d="m4.5 12 5 5 10-11"/>',
    'school': '<path d="M3 21h18M6 21V9l6-5 6 5v12M9 11h1m4 0h1m-6 4h1m4 0h1m-4 6v-3h2v3"/>',
    'user': '<circle cx="12" cy="8" r="3.5"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/>',
    'graduate': '<path d="m2 9 10-5 10 5-10 5zM6 11v5q6 5 12 0v-5m4-2v6"/>',
    'switch': '<path d="M3 8h15l-4-4m7 12H6l4 4"/>',
    'play': '<path d="m8 5 11 7-11 7z"/>',
    'pause': '<path d="M8 5v14m8-14v14"/>',
    'replay': '<path d="M4 10a8 8 0 1 1 0 5m0-12v7h7"/>',
    'inbox': '<path d="M3 15 6 5h12l3 10v5H3zM3 15h5l2 2h4l2-2h5"/>',
    'chat': '<path d="M4 4h16v13H9l-5 4z"/><path d="M8 9h8m-8 4h5"/>',
    'book': '<path d="M3 5h5q3 0 4 2 1-2 4-2h5v14h-5q-3 0-4 2-1-2-4-2H3zM12 7v13"/>',
    'flip': '<path d="M19 8a8 8 0 0 0-14 0m14-5v5h-5M5 16a8 8 0 0 0 14 0M5 21v-5h5"/>',
    'copy': '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V4H4v12h4"/>',
    'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" x2="4" y1="22" y2="15"></line>',
    'award': '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"></path><circle cx="12" cy="8" r="6"></circle>',
    'route': '<circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"></path><circle cx="18" cy="5" r="3"></circle>',
    'folder': '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"></path>',
    'folder-open': '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"></path>',
    'search': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    'lock': '<circle cx="12" cy="16" r="1"></circle><rect x="3" y="10" width="18" height="12" rx="2"></rect><path d="M7 10V7a5 5 0 0 1 10 0v3"></path>',
    'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>',
    'dumbbell': '<path d="M14.4 14.4 9.6 9.6"></path><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"></path><path d="m21.5 21.5-1.4-1.4"></path><path d="M3.9 3.9 2.5 2.5"></path><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"></path>',
    'left': '<path d="m14 5-7 7 7 7"/>',
    'right': '<path d="m9 5 7 7-7 7"/>',
    'fit': '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'minus': '<path d="M5 12h14"/>',
    'clear': '<path d="m6 6 12 12M18 6 6 18"/>',
    'sparkles': '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path>',
    'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>',
}

def icon(name):
    return f'<svg class="fh-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#fh-i-{name}"/></svg>'


def symbols():
    shapes = ''.join(f'<symbol id="fh-i-{name}" viewBox="0 0 24 24">{shape}</symbol>' for name, shape in ICONS.items())
    return f'<svg class="fh-symbols" aria-hidden="true" focusable="false"><defs>{shapes}</defs></svg>'
