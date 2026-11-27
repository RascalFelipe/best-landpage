"""The teacher's tools, grouped by what he opens them to do."""
from html import escape


# Each group owns one path. Staggered starting angles keep neighbouring
# groups visually distinct even in the still, reduced-motion view.
ORBITS = (
    ("agenda", "Agenda e horários", "#ffbd59", 16.5, 36, 18,
     (("google-calendar", "Google Agenda"), ("outlook", "Outlook"), ("calendly", "Calendly"), ("sponte", "Sponte"))),
    ("materiais", "Aulas prontas", "#80cfbb", 24, 49, 83,
     (("esl-brains", "ESL Brains"), ("off2class", "Off2Class"), ("teachingenglish", "TeachingEnglish"))),
    ("notas", "Notas e planejamento", "#c7a6e5", 31.5, 61, 155,
     (("notion", "Notion"), ("obsidian", "Obsidian"), ("trello", "Trello"), ("kaits", "Kaits"))),
    ("turmas", "Salas de aula virtuais", "#8fc8eb", 39, 74, 216,
     (("canvas-lms", "Canvas LMS"), ("google-classroom", "Google Classroom"), ("moodle", "Moodle"))),
    ("criacao", "Criação de materiais", "#f39c82", 46.5, 88, 273,
     (("canva", "Canva"), ("google-slides", "Google Apresentações"), ("powerpoint", "PowerPoint"))),
)


def professor_loop():
    rings, keys = [], []
    for i, (key, label, color, radius, seconds, offset, tools) in enumerate(ORBITS):
        nodes = []
        for index, (slug, name) in enumerate(tools):
            angle = offset + 360 * index / len(tools)
            nodes.append(f'''<span class="loop-node" style="--angle:{angle:g}deg" title="{escape(name)}">
              <img src="/assets/media/loop/{slug}.webp" alt="" width="96" height="96" loading="lazy" decoding="async">
            </span>''')
        direction = "reverse" if i % 2 else "normal"
        rings.append(f'''<div class="loop-ring" id="orbita-{key}" data-ring="{key}" aria-hidden="true"
          style="--ring-color:{color};--radius:{radius}cqi;--period:{seconds}s;--direction:{direction}">
          <span class="loop-path"></span>{''.join(nodes)}</div>''')
        names = " · ".join(escape(name) for _, name in tools)
        keys.append(f'''<li><button class="loop-key" type="button" data-ring-key="{key}" aria-pressed="false"
          style="--ring-color:{color}" disabled><i class="loop-swatch" aria-hidden="true"></i>
          <span><strong>{escape(label)}</strong><small>{names}</small></span></button></li>''')

    return f'''<section class="teacher-loop" id="percurso" aria-labelledby="loop-do-professor">
      <div class="loop-inner">
        <header class="loop-intro">
          <h2 id="loop-do-professor" tabindex="-1">O loop do <span>professor <em>enrolado</em></span></h2>
          <p>Para remarcar uma aula, Felipe consulta a agenda. Para lembrar onde parou, abre as notas. E o material da turma, em qual aba ficou?</p>
        </header>
        <figure class="loop-figure">
          <div class="loop-diagram" id="ferramentas-em-orbita">
            {''.join(rings)}
            <div class="loop-portrait"><img src="/assets/media/loop/felipe-preocupado.webp" alt="Felipe, o professor da história, olha preocupado para o celular." width="512" height="512" loading="lazy" decoding="async"></div>
          </div>
        </figure>
        <ul class="loop-legend" aria-label="Categorias de ferramentas. Selecione uma para destacar a órbita correspondente.">{''.join(keys)}</ul>
      </div>
    </section>'''
