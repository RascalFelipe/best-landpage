"""Static content for the three interactive BEST system concepts."""
from html import escape
import json
from unlock_console import AVAILABLE_COMPARISONS, GROUPS


CHAPTERS = [
    ("Reúna o material.", "Parta das anotações da turma e de uma atividade de Business English que você já usou.", "Reunir"),
    ("Mude o contexto.", "O aluno sabe explicar um atraso. No Exercises Lab, o professor adapta a pergunta para ele negociar outro prazo com o fornecedor.", "Adaptar"),
    ("Abra dois caminhos.", "Confira a pergunta na visão do aluno ou encaixe a prática em uma sequência de desafios no Track Forge.", "Conectar"),
    ("Prepare o encontro.", "Com a trilha pronta, acompanhe a próxima aula na agenda. Quando a equipe crescer, distribua os horários entre professores.", "Acompanhar"),
]

NODES = [
    ("notes", "Contexto", "nota", "atividade"),
    ("pack", "Atividade-base", "arquivo", "biblioteca"),
    ("group", "Turma", "grupo", "equipes"),
    ("edit", "Exercises Lab", "edição", "atividade"),
    ("preview", "Prévia do aluno", "prévia", "previa"),
    ("track", "Track Forge", "trilha", "mapa"),
    ("next", "Próxima aula", "agenda", "agenda"),
]

# Each term spells its part of BEST and opens the corresponding product screen.
ACRONYM_WORDS = {
    "b": [
        ("Banco de atividades", "biblioteca"),
        ("Biblioteca de questões", "biblioteca"),
        ("Base de exercícios", "biblioteca"),
        ("Biblioteca de aulas", "biblioteca"),
        ("Base de aprendizagem", "mapa"),
        ("Boas práticas", "formacao-metodologias-previa", "Práticas e metodologias na formação de professores"),
    ],
    "e": [
        ("Edição de perguntas", "atividade"),
        ("Exercícios por tema", "atividade"),
        ("Enunciados adaptados", "atividade"),
        ("Ensino personalizado", "plano-professor", "Orientações individuais para o professor"),
        ("Evolução do aluno", "conquista"),
        ("Estudo com propósito", "plano-aluno", "Plano de aprendizagem no portal do aluno"),
    ],
    "s": [
        ("Sequência de prática", "mapa"),
        ("Sequência da aula", "mapa"),
        ("Sequência de desafios", "mapa"),
        ("Suporte ao aluno", "suporte", "Acompanhamento e apoio ao aluno"),
        ("Sugestões de prática", "plano-aluno", "Próximos passos no plano de aprendizagem"),
        ("Soluções para ensinar", "formacao-metodologias-previa", "Atividade de formação sobre metodologias de ensino"),
    ],
    "t": [
        ("Turmas e horários", "agenda"),
        ("Time de professores", "equipes"),
        ("Turmas da escola", "agenda"),
        ("Trilhas de estudo", "mapa"),
        ("Treinamento docente", "formacao-metodologias-previa", "Formação de novos professores"),
        ("Treinamento de equipes", "trilha-rh-onboarding", "Trilha de integração e treinamento de equipes"),
    ],
}


def metric():
    return '''<section class="auto-metric" data-auto-metric data-before="40" data-after="30" aria-label="Comparação ilustrativa de tempo de preparo">
      <div class="number-side"><p class="metric-kicker">Cenário ilustrativo</p>
      <p class="metric-number" aria-label="25 por cento"><span data-count aria-hidden="true">25</span><span aria-hidden="true">%</span></p>
      <h2>menos tempo de preparo</h2></div>
      <div class="metric-detail"><div class="metric-pair"><span>Preparo habitual</span><strong>40 min</strong></div><div class="metric-bar"><i></i></div>
      <div class="metric-pair"><span>Reutilizando a atividade</span><strong>30 min</strong></div><div class="metric-bar alt"><i></i></div>
      <p>Dez minutos por aula somam 50 minutos em cinco aulas. Os tempos deste exemplo são hipotéticos.</p></div>
    </section>'''


def word_cycle(icon, key):
    rotate_words = key == "circuito"
    rows = []
    for group, (pillar, _, __) in GROUPS.items():
        examples = [(item["name"], item["media"][0][0], item["media"][0][2])
                    for item in AVAILABLE_COMPARISONS if item["group"] == group]
        label, file, alt = examples[0]
        if rotate_words:
            examples = [(pillar, file, alt), *ACRONYM_WORDS[group]]
            content = f'<strong class="word-name" aria-hidden="true"><b>{pillar[0]}</b><span data-suffix>{pillar[1:]}</span></strong>'
            content += f'<img class="word-glimpse" src="/assets/media/{file}.webp" alt="" width="112" height="48" loading="lazy" decoding="async">'
            button_label = f"Ver {pillar}"
        else:
            content = f'<strong class="word-name" lang="en" aria-hidden="true"><b>{pillar[0]}</b><span>{pillar[1:]}</span></strong><small aria-hidden="true" data-suffix>{escape(label)}</small>'
            button_label = f"{pillar} · {label}. Ver a tela."
        encoded = escape(json.dumps(examples, ensure_ascii=False), quote=True)
        rows.append(f'<button class="word-cell" type="button" data-pillar="{pillar}" data-examples="{encoded}" data-proof="{file}" data-proof-label="{escape(alt)}" aria-label="{escape(button_label)}">{content}</button>')
    mode = " data-rotate-words" if rotate_words else ""
    subject = "ciclo de palavras" if rotate_words else "exemplos"
    controls = f'<button type="button" class="word-motion" aria-label="Pausar {subject}" title="Pausar {subject}" hidden>{icon("pause")}</button>'
    hint = "" if rotate_words else '<p class="component-hint">Selecione uma área para ver o exemplo no sistema.</p>'
    return f'''<section class="word-panel"{mode} aria-label="BEST em quatro letras"><div class="component-head"><h2>BEST em quatro letras</h2>{controls}</div>
    <div class="word-grid">{"".join(rows)}</div>{hint}</section>'''


def route(key):
    headers = {"circuito":"O circuito da aula","pulso":"O sinal da aula","modulo":"Conexões da trilha"}
    choice = ''.join(f'<button type="button" data-stop="{i}" aria-label="Etapa {i+1}, {label}" aria-pressed="{str(i==0).lower()}">{label}</button>' for i,(_,__,label) in enumerate(CHAPTERS))
    copy = ''.join(f'<article data-chapter="{i}"{"" if i==0 else " hidden"}><h2>{title}</h2><p>{line}</p></article>' for i,(title,line,_) in enumerate(CHAPTERS))
    nodes = ''.join(f'<button type="button" class="map-node" data-node="{name}" data-file="{file}" aria-label="{escape(label)}. Abrir captura"><i class="glyph g-{name}" aria-hidden="true"></i><span>{escape(label)}</span></button>' for name,label,_,file in NODES)
    instruction = "Role para construir. Arraste um nó para mudar a conexão." if key=="circuito" else "Role para construir o percurso. Toque nos nós para ver o BEST."
    still_instruction = "Selecione uma etapa. Arraste um nó para mover ou toque para ver o BEST." if key=="circuito" else "Selecione uma etapa. Toque nos nós para ver o BEST."
    reset = '<button type="button" data-reset-map class="route-reset" hidden>Restaurar posições</button>' if key=="circuito" else ''
    return f'''<section class="route-story" id="percurso" data-layout="{key}" aria-label="{headers[key]}"><div class="route-pin"><div class="route-inner shell">
      <div class="route-text"><div class="route-kicker"><i></i><span>{headers[key]}</span></div>
      <div class="route-copy">{copy}</div><nav class="route-stops" aria-label="Etapas da aula">{choice}</nav>
      <p class="route-instruction"><span class="scroll-help">{instruction}</span><span class="static-help">{still_instruction}</span></p>{reset}</div>
      <div class="route-board" role="group" aria-label="Fluxograma interativo do preparo"><svg class="route-svg" aria-hidden="true" preserveAspectRatio="none"><g data-wires></g><circle class="traveller" r="3.2"></circle></svg>{nodes}</div>
    </div><div class="route-progress" aria-hidden="true"><i></i></div></div></section>'''


def cyber_sections(body, key, icon):
    return body.replace("{{word_cycle}}",word_cycle(icon, key)).replace("{{route}}",route(key)).replace("{{metric}}",metric())
