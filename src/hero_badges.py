"""Student attendance milestones and celebration artwork from BEST."""
from pathlib import Path
from hero_icons import icon

ART = Path(__file__).parent / 'artwork' / 'hero-awards'
# Built-in milestones from BEST's attendance streak collection.
MILESTONES = (
    (3, 'Primeira Faísca', 'sparkles'), (5, 'Entrando no Ritmo', 'flame'),
    (10, 'Ganhando Impulso', None), (20, 'Constância', None),
    (30, 'Compromisso', None), (50, 'Sequência BEST', None),
)


def streak_mark(count, glyph):
    return f'<span class="streak-badge-mark">{icon(glyph)}<b>{count}</b></span>'


def award_art(presentation):
    return (ART / f'{presentation}.html').read_text().replace('{{artwork}}', streak_mark(5, 'flame'))


def streak_history():
    attended = ''.join(f'<li aria-label="Presença registrada em {day}">{icon("check")}<small>{day}</small></li>' for day in ('21/10', '28/10', '04/11', '11/11'))
    return f'''<div class="fx-run"><div><small>Sequência atual</small><strong data-run-length>4 aulas seguidas</strong></div><ol aria-label="Histórico de presença">{attended}<li class="fx-today" data-today aria-label="18/11, presença pendente">{icon('clock')}<small>18/11</small></li></ol></div>'''


def streak_student():
    return f'''<div class="fx-register fx-student-run"><div class="fh-identity"><div><strong>Minhas aulas</strong><small>Novembro · Inglês para projetos</small></div></div>{streak_history()}<p data-student-status aria-live="polite">Última aula aguardando registro.</p></div>'''


def streak_register(avatar, button, custom_button):
    return f'''<div class="fx-badge-paths" role="group" aria-label="Como a conquista é concedida">
       <button type="button" data-badge-path="streak" aria-pressed="true">{icon('calendar')}Por presença</button>
       <button type="button" data-badge-path="teacher" aria-pressed="false">{icon('award')}Pelo professor</button></div>
       <div class="fx-badge-path" data-badge-example="streak"><div class="fx-register"><button type="button" class="fh-identity fx-last-class" data-do="select-class" aria-pressed="false">{avatar}<span><strong>Lívia</strong><small>Quarta, 18/11 · 09h – 10h · Aula individual</small></span>{icon('calendar')}</button>
       {streak_history()}</div>
       <div class="fh-action-row"><small data-run-note>Mais uma presença para conquistar Entrando no Ritmo.</small>{button}</div></div>
       <div class="fx-badge-path" data-badge-example="teacher" hidden><div class="fx-register"><div class="fh-identity">{avatar}<div><strong>Lívia</strong><small>Conquista criada pelo professor</small></div></div>
       <div class="fx-custom-rule"><strong>Projeto apresentado</strong><p>Apresente seu projeto e responda às perguntas da turma.</p></div>
       <label class="fh-field">Motivo da conquista<textarea data-award-reason maxlength="180" rows="2">Lívia apresentou o projeto e respondeu às perguntas da turma.</textarea></label></div>
       <div class="fh-action-row">{custom_button}</div></div>'''



def streak_award(button):
    return f'''<article class="fx-award-card"><div class="fx-award-visual">{award_art('reveal')}</div><div class="fx-award-copy"><span class="fx-eyebrow" data-award-source>5 aulas seguidas</span><h3 data-award-title>Entrando no Ritmo</h3><p data-award-copy>Lívia, você esteve presente em cinco aulas seguidas.</p>{button}</div></article>'''


def streak_collection():
    buttons = []
    for count, title, glyph in MILESTONES:
        earned = glyph is not None
        state = 'Conquistada' if earned else 'Bloqueada'
        face = streak_mark(count, glyph) if earned else '<span aria-hidden="true">?</span>'
        buttons.append(f'<button type="button" data-medal="{count}" data-glyph="{glyph or ""}" data-title="{title}" aria-label="{title} · {count} aulas seguidas · {state}" aria-pressed="{str(count == 5).lower()}">{face}</button>')
    buttons.append('<button type="button" data-medal="projeto" data-glyph="award" data-title="Projeto apresentado" aria-label="Projeto apresentado · Conquista de Felipe · Bloqueada" aria-pressed="false"><span aria-hidden="true">?</span></button>')
    nav = lambda delta, glyph, label: f'<button type="button" class="fx-gallery-arrow" data-badge-step="{delta}" aria-label="{label}">{icon(glyph)}</button>'
    return f'''<div class="fx-gallery" role="group" aria-label="Galeria de conquistas de Lívia">
       <div class="fx-gallery-top"><span data-gallery-total>2 de 7 conquistadas</span><span data-gallery-index>2 / 7</span></div>
       <div class="fx-gallery-stage" data-gallery-swipe>{nav(-1, 'left', 'Conquista anterior')}<div class="fx-gallery-art">{award_art('ambient')}<span class="fx-question-mark" data-locked-face hidden aria-hidden="true">?</span></div>{nav(1, 'right', 'Próxima conquista')}</div>
       <div class="fx-badge-details" aria-live="polite" aria-atomic="true"><small data-gallery-state>Conquistada</small><h3 data-gallery-title>Entrando no Ritmo</h3><p data-gallery-criteria>Participe de 5 aulas seguidas.</p><p class="fx-gallery-reason" data-gallery-reason hidden></p></div>
       <div class="fx-thumbnails" role="group" aria-label="Escolher conquista">{''.join(buttons)}</div></div>'''
