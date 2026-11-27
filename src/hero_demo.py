"""Render the selectable BEST hero. All lesson data here is illustrative."""
from html import escape

from hero_icons import icon, symbols
from hero_badges import streak_register, streak_student, streak_award, streak_collection

TOPICS = (
    ('agenda', 'Agenda', 'calendar'),
    ('trilhas', 'Trilhas', 'track'),
    ('turmas', 'Turmas', 'group'),
    ('acompanhamento', 'Acompanhamento', 'pulse'),
    ('feedback', 'Feedback', 'cards'),
    ('conquistas', 'Conquistas', 'award'),
)
HERO_SUBTITLE = 'O sistema BEST junta o que está ao redor da sua aula para sobrar tempo para você focar no que faz de melhor: ensinar.'
PEOPLE = {'Lívia': 'liv', 'Bruno': 'bru', 'Camila': 'cam', 'André': 'and',
          'Felipe': 'fel', 'Marina': 'mar', 'Rafa': 'raf', 'Coordenação': 'esc'}
def avatar(name):
    return f'<span class="fh-avatar av-{PEOPLE[name]}" aria-hidden="true">{name[0]}</span>'


def action(label, verb='next', glyph='arrow', extra=''):
    return f'<button class="fh-action" type="button" data-do="{verb}" {extra}>{label}{icon(glyph)}</button>'


def badge(label, style=''):
    return f'<span class="fh-badge {style}"><i aria-hidden="true"></i>{label}</span>'


def heading(title, context='', aside=''):
    eyebrow = f'<p class="fh-context">{context}</p>' if context else ''
    return f'<div class="fh-heading"><div>{eyebrow}<h2>{title}</h2></div>{aside}</div>'


# Each beat declares duration, point of view, author, timing label, caption and content.
def stories():
    return {
        'agenda': (
            (4.5, 'Escola', 'Coordenação', 'Matrícula', 'A coordenação reserva as manhãs de sábado, às 8h, para uma nova aluna de Felipe.', ''),
            (3.4, 'Professor', 'Felipe', 'Agenda', 'A nova aula aparece no sábado às 8h na agenda de Felipe.', ''),
            (6.1, 'Professor', 'Felipe', 'Registro', 'Felipe abre a aula de Lívia de quarta-feira às 9h e registra a presença.', ''),
            (4.1, 'Aluno', 'Lívia', 'Progresso', 'No portal de Lívia, a aula concluída atualiza a barra de progresso do mês.', '')),
        'trilhas': (
            (8.5, 'Aluno', 'Lívia', 'Escolher tema', 'Lívia concluiu Abrir uma reunião. Entre as duas próximas aulas, ela escolhe Definir o escopo.', ''),
            (4.8, 'Professor', 'Felipe', 'Receber pedido', 'O pedido chega a Felipe com o nome da aluna e a aula escolhida.', '')),
        'turmas': (
            (5.0, 'Professor', 'Felipe', 'Sugestões', 'Felipe escolhe a dupla sugerida para Lívia e Bruno.', ''),
            (8.5, 'Professor', 'Felipe', 'Gestão', 'Com Lívia e Bruno já selecionados, Felipe define o horário e cria a turma.', ''),
            (8.6, 'Professor', 'Felipe', 'Compatibilidade', 'Felipe compara os perfis e vê como conduzir a primeira aula do grupo.', '')),
        'acompanhamento': (
            (4.6, 'Professor', 'Felipe', 'Sinais', 'Felipe vê a queda na frequência de Rafa e a sugestão de contato.', ''),
            (6.0, 'Professor', 'Felipe', 'Registrar ação', 'O professor registra o contato e combina o próximo acompanhamento.', ''),
            (4.8, 'Escola', 'Coordenação', 'Retorno', 'A coordenação consulta o acompanhamento de Rafa e a próxima ação.', '')),
        'feedback': (
            (6.2, 'Professor', 'Felipe', 'Criar cartões', 'Felipe prepara um cartão de vocabulário, um de pronúncia e um de gramática.', ''),
            (2.8, 'Professor', 'Felipe', 'Publicar', 'Felipe publica os três flashcards para a turma de Inglês para projetos.', ''),
            (8.0, 'Aluno', 'Lívia', 'Praticar', 'Lívia vira cada um dos três cartões e confere a resposta.', '')),
        'conquistas': (
            (3.6, 'Professor', 'Felipe', 'Registro', 'Felipe seleciona a última aula de Lívia e registra a presença.', heading('Registrar presença', 'Agenda de Felipe') + streak_register(avatar('Lívia'), action('Registrar aula dada', 'register', 'check'), action('Conceder conquista', 'grant', 'award'))),
            (2.8, 'Aluno', 'Lívia', 'Sequência', 'Lívia vê a última aula passar de pendente a concluída. Agora são cinco presenças seguidas.', heading('Minha frequência', 'Perfil de Lívia') + streak_student()),
            (4.6, 'Aluno', 'Lívia', 'Conquista', 'A quinta presença seguida libera automaticamente a conquista Entrando no Ritmo.', heading('Nova conquista', 'Perfil de Lívia') + streak_award(action('Ver minha coleção', 'next', 'award'))),
            (30, 'Aluno', 'Lívia', 'Coleção', 'Lívia pode rever a conquista na sua coleção.', heading('Minhas conquistas', 'Perfil de Lívia') + streak_collection())),

    }


def hero_demo():
    decks = stories()
    tabs = []
    panels = []
    for i, (topic, label, glyph) in enumerate(TOPICS):
        selected = 'true' if i == 0 else 'false'
        tabindex = 0 if i == 0 else -1
        tabs.append(f'<button type="button" role="tab" id="fh-tab-{topic}" aria-controls="fh-panel-{topic}" aria-selected="{selected}" tabindex="{tabindex}" data-topic="{topic}">{icon(glyph)}<span>{label}</span></button>')
        frames = []
        for j, (duration, role, name, step, caption, content) in enumerate(decks[topic]):
            hidden = ' hidden' if j else ''
            frames.append(f'<div class="fh-frame" data-seconds="{duration}" data-role="{role}" data-name="{name}" data-step="{step}" data-caption="{escape(caption)}"{hidden}>{content}</div>')
        hidden = ' hidden' if i else ''
        panels.append(f'<div role="tabpanel" id="fh-panel-{topic}" aria-labelledby="fh-tab-{topic}" data-deck="{topic}"{hidden}>{"".join(frames)}</div>')

    return f'''{symbols()}<section class="feature-hero" id="aula" aria-labelledby="circuito-title">
      <div class="fh-shell"><div class="fh-intro">
        <h1 id="circuito-title"><span>Hoje você é professor,</span> <span>secretaria e financeiro</span> <span><em>ao mesmo tempo.</em></span></h1>
        <p class="fh-lead">{HERO_SUBTITLE}</p>
      </div>
      <div class="fh-demo" id="aula-com-best" aria-label="Demonstração interativa do BEST">
        <div class="fh-tabs" role="tablist" aria-label="Escolher recurso">{"".join(tabs)}</div>
        <div class="fh-app">
          <div class="fh-chrome"><div class="fh-portal"><span class="brand-icon" aria-hidden="true"></span><span data-portal>Portal da escola</span></div>
            <span class="fh-account"><i data-initial aria-hidden="true">C</i><span data-who>Coordenação</span></span></div>
          <div class="fh-workspace">{"".join(panels)}<iframe class="fh-product" title="Demonstração interativa dos portais BEST" src="/demo/index.html?v=flow-3" allow="clipboard-write"></iframe><span class="fh-cursor" aria-hidden="true" hidden><i></i><svg width="24" height="29" viewBox="0 0 24 29"><path d="M2 2v21l5.7-5.3 4.5 9.1 4.4-2.2-4.4-8.7 8.1-.9Z" fill="#fff8e8" stroke="#25211e" stroke-width="1.8" stroke-linejoin="round"/></svg></span></div>
          <div class="fh-perspectives"><button type="button" data-do="role">{icon('switch')}<span data-other-role>Ver como aluno</span></button>
          <button type="button" data-do="sound" aria-pressed="false">{icon('sound')}<span>Ativar som</span></button><button type="button" data-do="explore">{icon('search')}<span data-explore-label>Abrir agenda completa</span></button></div>
        </div>
        <div class="fh-transport"><button type="button" class="fh-play" data-do="play">{icon('play')}<span>Ver em ação</span></button>
          <div class="fh-steps" role="group" aria-label="Etapas da demonstração"></div></div>
        <p class="fh-caption" data-caption-line>A coordenação reserva as manhãs de sábado, às 8h, para uma nova aluna de Felipe.</p>
        <span class="fh-sr" role="status" aria-live="polite" data-announcement></span>
      </div>
      <div class="fh-booking">
        <button type="button" class="fh-book" data-book>Agendar uma demonstração</button>
        <noscript><a href="https://wa.me/5511999324853?text=Quero%20agendar%20uma%20demonstra%C3%A7%C3%A3o%20do%20BEST.">Falar com Felipe pelo WhatsApp</a></noscript>
      </div></div>
    </section>'''
