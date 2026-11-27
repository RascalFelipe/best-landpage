"""Three illustrative Track Forge layouts using the same lessons and progress."""
from hero_icons import icon

# ID, title, module, state, use icon, canvas subtitle, optional practice
LESSONS = (
    ('inicio', 'Abrir uma reunião', 'reunioes', 'done', 'flag', 'Ponto de partida', False),
    ('prazo', 'Negociar um prazo', 'reunioes', 'ready', 'trophy', 'Desafio', True),
    ('proposta', 'Apresentar uma proposta', 'reunioes', 'ready', 'dumbbell', 'Exercícios', False),
    ('marco', 'Marco do projeto', 'entregas', 'locked', 'lock', 'Marco', False),
)
DEFAULT_LESSON = LESSONS[1][1]
STATES = {'done': 'Concluída', 'ready': 'Disponível', 'locked': 'Bloqueada'}
MODULES = (('reunioes', 'Reuniões'), ('entregas', 'Entregas'))
LAYOUTS = (('canvas', 'Mapa livre', 'track'), ('track', 'Trilha horizontal', 'route'), ('list', 'Lista em pastas', 'folder'))


def lesson_attributes(lesson):
    key, title, _, state, *_ = lesson
    pressed = str(key == 'prazo').lower()
    return f'data-lesson="{key}" data-title="{title}" data-state="{state}" aria-pressed="{pressed}" aria-label="{title} · {STATES[state]}"'


def canvas(role):
    arrows = f'fh-arrow-{role}'
    graph = f'''<svg class="fx-wires" viewBox="0 0 800 290" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="{arrows}" viewBox="0 0 8 8" markerWidth="5" markerHeight="5" refX="7" refY="4" orient="auto-start-reverse"><path d="M1 1 7 4 1 7" fill="none" stroke="#a39a91" stroke-width="1.2"/></marker></defs>
      <path class="fx-region" d="M23 122 Q28 80 63 81 C169 80 183 131 259 53 Q281 22 335 24 L432 24 Q494 27 495 63 C507 105 526 179 506 244 Q495 271 452 269 L325 269 C227 269 218 220 116 224 Q42 230 31 192 Z"/>
      <path class="fx-region fx-region-gate" d="M572 81 Q582 61 617 60 L724 63 Q765 67 770 102 L776 183 Q779 222 745 225 L614 221 Q576 220 574 181 Z"/>
      <g class="fx-edges" marker-end="url(#{arrows})"><path d="M140 137 C225 137 236 72 327 72"/><path d="M140 137 C225 137 236 194 327 194"/><path d="M395 72 C504 72 534 137 631 137"/><path d="M395 194 C504 194 534 137 631 137"/></g></svg>'''
    positions = ((14, 47), (45, 25), (45, 67), (83, 47))
    nodes = []
    for lesson, (x, y) in zip(LESSONS, positions):
        _, title, _, state, glyph, kind, _ = lesson
        mark = f'<i class="fx-stamp">{icon("check" if state == "done" else "lock")}</i>' if state != 'ready' else ''
        nodes.append(f'''<button type="button" class="fx-map-node" {lesson_attributes(lesson)} style="--x:{x}%;--y:{y}%">
           <span class="fx-map-face">{icon(glyph)}{mark}</span>
           <span class="fx-map-label"><strong>{title}</strong><small>B1 · {kind}</small></span></button>''')
    legend = ''.join(f'<span class="fx-key {state}"><i></i>{label}</span>' for state, label in (
        ('done', 'Concluída'), ('ready', 'Em aberto'), ('locked', 'Bloqueada')))
    controls = ''.join(f'<button type="button" data-map-zoom="{value}" aria-label="{label}" title="{label}">{icon(glyph)}</button>' for value, glyph, label in (
        ('in', 'plus', 'Ampliar mapa'), ('out', 'minus', 'Reduzir mapa'), ('fit', 'fit', 'Enquadrar mapa')))
    return f'''<div class="fx-canvas" data-layout-view="canvas">
      <div class="fx-map-window"><div class="fx-map-field">{graph}<span class="fx-region-label">Reuniões</span><span class="fx-region-label end">Entregas</span>{''.join(nodes)}</div></div>
      <div class="fx-map-footer"><div class="fx-map-legend">{legend}</div><div class="fx-zoom">{controls}</div></div></div>'''


def stop(lesson):
    _, title, _, state, glyph, _, optional = lesson
    note = '<small>Prática opcional</small>' if optional else ''
    mark = icon('check' if state == 'done' else glyph)
    return f'''<div class="world-track-stop" data-state="{state}"><button type="button" class="world-track-node" {lesson_attributes(lesson)}>
        <span class="world-track-circle">{mark}</span><span class="world-track-node-title"><strong>{title}</strong>{note}</span><small>{STATES[state]}</small></button></div>'''


def ordered(layout, role):
    is_list = layout == 'list'
    prefix = f'fh-{role}-{layout}'
    search = f'''<label class="world-folder-search"><span>Buscar tópico ou aula</span><span class="world-folder-search-input">{icon('search')}
        <input data-folder-search type="search" placeholder="Nome do tópico ou da aula" autocomplete="off">
        <button type="button" data-clear-search hidden aria-label="Limpar busca">{icon('clear')}</button></span></label>''' if is_list else ''
    tabs, panels = [], []
    for index, (key, title) in enumerate(MODULES):
        lessons = [lesson for lesson in LESSONS if lesson[2] == key]
        count = sum(lesson[3] == 'done' for lesson in lessons)
        selected = index == 0
        folder = f'<span data-folder-icon>{icon("folder-open" if selected else "folder")}</span>' if is_list else ''
        lock = icon('lock') if all(lesson[3] == 'locked' for lesson in lessons) else ''
        tabs.append(f'''<button type="button" role="tab" data-module="{key}" data-module-name="{title}" aria-selected="{str(selected).lower()}" tabindex="{0 if selected else -1}" id="{prefix}-{key}-tab" aria-controls="{prefix}-{key}">{folder}{lock}<span>{title}</span><small data-folder-count data-original="{count}/{len(lessons)}">{count}/{len(lessons)}</small></button>''')
        panels.append(f'''<div id="{prefix}-{key}" role="tabpanel" aria-labelledby="{prefix}-{key}-tab" class="world-track-viewport" tabindex="0" data-module-panel="{key}" {'' if selected else 'hidden'}><div class="world-track-sequence">{''.join(stop(item) for item in lessons)}</div></div>''')
    nav = '' if is_list else f'''<div class="world-track-navigation" data-track-nav hidden><button type="button" data-pan="-1" aria-label="Rolar para a esquerda">{icon('left')}</button><small>Deslize para explorar</small><button type="button" data-pan="1" aria-label="Rolar para a direita">{icon('right')}</button></div>'''
    return f'''<div class="world-track {'world-folder-list' if is_list else 'fx-horizontal'}" data-layout-view="{layout}" hidden>
      <div class="world-track-progress"><div><strong>Progresso na trilha</strong><small>1/2 etapas obrigatórias concluídas</small></div><div class="world-track-meter" role="progressbar" aria-label="Etapas obrigatórias" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"><i style="width:50%"></i></div></div>
      {search}<div class="world-track-tabs" role="tablist" aria-label="{'Pastas de tópicos' if is_list else 'Módulos da trilha'}">{''.join(tabs)}</div>{nav}{''.join(panels)}
      {('<p class="world-folder-empty" data-no-lessons hidden>Nenhum tópico ou aula encontrado.</p>' if is_list else '')}</div>'''


def track_example(role):
    controls = ''.join(f'<button type="button" data-layout="{key}" aria-pressed="{str(i == 0).lower()}">{icon(glyph)}<span>{label}</span></button>' for i, (key, label, glyph) in enumerate(LAYOUTS))
    return f'''<div class="fx-track-example"><div class="fx-choose"><span>Formato do exemplo</span><div class="fx-layouts" role="group" aria-label="Formato do exemplo">{controls}</div></div>
      {canvas(role)}{ordered('track', role)}{ordered('list', role)}
      <div class="fx-selection"><span>Aula selecionada</span><strong data-picked-title>{DEFAULT_LESSON}</strong><small data-picked-state>Disponível</small></div></div>'''
