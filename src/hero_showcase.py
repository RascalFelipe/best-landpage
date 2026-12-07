"""Compact product moments for the BEST landing hero."""
HERO_SUBTITLE = "A BEST te traz a liberdade para focar no que faz de melhor: ensinar."
from hero_icons import symbols, icon
from hero_badges import award_art


def product_card(kind, identity):
    if kind == 'awards':
        art = award_art('ambient').replace('_hero-ambient-R_0_', identity)
        content = f'''<div class="hs-person"><span class="hs-avatar">L</span><div><strong>Lívia</strong><small>Minha frequência</small></div></div>
        <div class="hs-attendance"><span>✓</span><span>✓</span><span>✓</span><span>✓</span><span class="hs-fifth">✓</span></div>
        <div class="hs-count"><span>5 aulas seguidas</span></div>
        <div class="hs-award">{art}</div><h3>Entrando no Ritmo</h3><p>Cada presença vira uma conquista.</p>'''
        title = 'Conquistas'
    elif kind == 'tracks':
        content = '''<small>INGLÊS PARA PROJETOS</small><h3>Seu próximo passo</h3>
        <div class="hs-path"><div class="hs-node done"><i>✓</i><span>Abrir uma reunião<small>Concluída</small></span></div>
        <div class="hs-branches"><div class="hs-node chosen"><i>◇</i><span>Definir o escopo<small>Escolha de Lívia</small></span></div><div class="hs-node"><i>◇</i><span>Negociar prazos<small>Disponível</small></span></div></div></div>
        <div class="hs-result"><b>Pedido recebido</b><span>Felipe já pode preparar a próxima aula.</span></div>'''
        title = 'Trilhas'
    else:
        content = '''<div class="hs-person"><span class="hs-avatar">R</span><div><strong>Rafa</strong><small>Precisa de acompanhamento</small></div></div>
        <h3>Perceba os sinais.</h3><div class="hs-chart" aria-label="Exemplo de queda na frequência"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <p>A frequência caiu nas últimas semanas.</p><div class="hs-action">Combinar um novo horário</div><div class="hs-result"><b>Contato registrado</b><span>Próxima ação visível para a escola.</span></div>'''
        title = 'Acompanhamento'
    return f'<article class="hs-card hs-{kind}" data-moment="{kind}"><header>{icon("award" if kind == "awards" else "track" if kind == "tracks" else "pulse")}<span>{title}</span><span class="hs-card-brand">BEST</span></header><div class="hs-card-body">{content}</div></article>'


def screenshot_card(kind, title, asset):
    dimensions = {'agenda-professor-20261129.jpg': (1440, 936), 'track-forge-canvas': (1000, 528), 'alerta-saude': (1050, 582), 'feedback-turma': (1968, 1230), 'revisao-flashcards': (1732, 1083), 'equipes': (939, 931), 'plano-aluno': (1287, 848)}
    width, height = dimensions[asset]
    filename = asset if '.' in asset else asset + '.webp'
    return f'<article class="hs-card hs-shot hs-{kind}" data-moment="{kind}"><header><span>{title}</span><span class="hs-card-brand">BEST</span></header><img src="/assets/media/{filename}" alt="{title} no sistema BEST" width="{width}" height="{height}" decoding="async" draggable="false"></article>'


def gallery_columns():
    shots = {
        'calendar': ('Calendário', 'agenda-professor-20261129.jpg'),
        'forge': ('Track Forge', 'track-forge-canvas'),
        'followup': ('Acompanhamento', 'alerta-saude'),
        'feedback': ('Feedback de aula', 'feedback-turma'),
        'notebook': ('Revisão e flashcards', 'revisao-flashcards'),
        'groups': ('Alunos e turmas', 'equipes'),
        'plan': ('Plano de ação', 'plano-aluno'),
    }
    columns = (
        ('calendar', 'forge', 'feedback', 'groups'),
        ('plan', 'groups', 'notebook', 'calendar'),
        ('awards', 'followup', 'plan', 'notebook'),
    )
    markup = []
    for column, kinds in enumerate(columns):
        # The middle column fills the space above and below the headline.
        decorative = ' aria-hidden="true"' if column == 1 else ''
        sequences = []
        for repeat in range(2):
            tiles = [
                product_card(kind, f'hs-wall-award-{repeat}') if kind == 'awards'
                else screenshot_card(kind, *shots[kind])
                for kind in kinds
            ]
            hidden = ' aria-hidden="true"' if repeat else ''
            sequences.append(f'<div class="hs-sequence"{hidden}>{"".join(tiles)}</div>')
        markup.append(f'<div class="hs-column"{decorative}><div class="hs-track">{"".join(sequences)}</div></div>')
    return ''.join(markup)


def hero_showcase():
    description = HERO_SUBTITLE.replace('ensinar.', '<strong class="hs-teach">ensinar</strong>.')
    return f'''{symbols()}<section class="feature-hero hs-hero" id="aula" aria-labelledby="circuito-title">
    <div class="hs-opening" hidden aria-label="Introdução BEST"><div class="hs-opening-halo"></div>
      <div class="hs-opening-headline" role="group" aria-label="Várias plataformas. Professor enrolado. Os sinais surgem. Alunos frustrados. Mais um aluno desistiu.">
        <span data-type-delay="100">Várias plataformas.</span>
        <span data-type-delay="244">Professor enrolado.</span>
        <span data-type-delay="180">Os sinais surgem.</span>
        <span><span data-type-delay="146">Alunos </span><span class="hs-joining" data-type-delay="116" data-key-ms="67.5" data-erase-after="980">satisf</span><span class="hs-loss" data-type-delay="130" data-key-ms="85">frustrados.</span></span>
        <span><span data-type-delay="350">Mais um aluno </span><span class="hs-joining" data-type-delay="116" data-key-ms="67.5" data-erase-after="980">entr</span><span class="hs-loss" data-type-delay="130" data-key-ms="85">desistiu.</span></span>
      </div>
      <div class="hs-opening-logos" aria-hidden="true"></div><div class="hs-opening-dot" aria-hidden="true"></div><button class="hs-opening-skip" type="button">Pular introdução</button>
    </div>
    <div class="hs-copy"><h1 id="circuito-title">Hoje você é <span class="hs-role-teacher">professor</span>,<br><span class="hs-role-admin">secretaria</span> e <span class="hs-role-admin">financeiro</span><br><em>ao mesmo tempo!</em></h1>
    <p>{description}</p><div class="hs-ctas"><a class="hs-plan-link" href="#planos">Quero usar o sistema</a><!-- <button type="button" class="hs-try" data-open-demo aria-haspopup="dialog">Experimentar o sistema</button> --></div></div>
    <div class="hs-gallery" role="region" aria-label="O BEST em ação">
      <div class="hs-wall">{gallery_columns()}</div>
      <button class="hs-motion" type="button" aria-label="Pausar movimento da galeria" title="Pausar movimento da galeria" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="hs-pause-icon" d="M9 6v12m6-12v12"/><path class="hs-play-icon" d="m8 5 10 7-10 7z"/></svg>
      </button>
    </div>
    </section><dialog class="hs-demo-dialog" aria-labelledby="hs-demo-title">
    <header class="hs-demo-header"><div><h2 id="hs-demo-title">Experimente o BEST</h2><p>Explore os recursos com dados de exemplo.</p></div><button type="button" data-close-demo aria-label="Fechar demonstração">Fechar</button></header>
    <div class="hs-demo-mount"></div></dialog>'''
