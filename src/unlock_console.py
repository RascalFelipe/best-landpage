"""Portuguese workflow comparisons for the Circuito unlock console."""
from html import escape


GROUPS = {
    "b": ("Business", "Gestão de aulas e equipe", "Organize sua semana e distribua turmas quando a escola crescer."),
    "e": ("Education", "Trilhas de aprendizagem", "Escolha como seus alunos vão explorar e praticar o conteúdo."),
    "s": ("Solutions", "Apoio a cada aluno", "Do primeiro objetivo ao próximo contato, saiba como agir."),
    "t": ("Training", "Formação e treinamentos", "Forme professores de idiomas ou crie trilhas de treinamento para sua equipe."),
}

# One plaque per workflow. This order also drives the scroll tour and the brand cycle.
COMPARISONS = [
    dict(
        key="agenda", group="b", name="Agenda e reposições", tool_line="Google Agenda + planilha",
        problem="Uma aula mudou de dia. Você altera o horário na agenda e depois abre a planilha para registrar o que aconteceu.",
        tools=[("Google Agenda", "Horários e remarcações"), ("Sheets ou Excel", "Registro das aulas dadas e canceladas")],
        benefit="Uma agenda que conta o que aconteceu.",
        outcome="Veja as aulas do dia ou da semana. Marque presenças ou cancelamentos direto da mesma página.",
        media=[("registro-aula", "Registro", "Próxima aula de uma aluna com controles para dar, remarcar ou cancelar a aula", "64%"),
               ("agenda", "Agenda", "Calendário de aulas da escola", "43%")],
        thumbnails={"registro-aula": "registro-aula-compacto"},
    ),
    dict(
        key="equipe", group="b", name="Professores e turmas", tool_line="Planilha de turmas + mensagens",
        problem="Uma nova turma quer estudar na terça à noite. Você cruza a planilha com mensagens de vários professores para descobrir quem pode assumir.",
        tools=[("Sheets ou Excel", "Relação entre turmas e professores"), ("WhatsApp", "Consulta de horários disponíveis")],
        benefit="Encontre quem pode assumir a turma.",
        outcome="Consulte a disponibilidade da equipe, convide novos professores para a escola e crie turmas. Você pode sugerir turmas fixas ou aulas extras para alunos com perfis parecidos.",
        media=[("equipe-agenda", "Disponibilidade", "Disponibilidade da equipe para o mesmo horário, com uma opção semanal e outra só para a data", "48%"),
               ("recomendacoes-de-turmas", "Recomendações", "Sugestões de pares, trios e grupos de quatro com perfis compatíveis no painel da escola", "45%")],
    ),
    dict(
        key="branding", group="b", name="Branding", tool_line="Logotipo + paleta de cores",
        problem="Você ajusta o logotipo e as cores da escola em cada ferramenta que usa com a equipe e os alunos.",
        tools=[("Arquivos do logotipo", "Versões da marca para cada ferramenta"), ("Guia de cores", "Códigos da paleta da escola")],
        benefit="Seu sistema com a identidade da sua escola.",
        outcome="No cadastro da escola, adicione seu próprio logotipo e personalize as cores do sistema.",
        media=[("identidade-da-escola", "Cores", "Cartão de personalização do cadastro da escola com seleção de cores e prévia do portal", "33%")],
    ),
    dict(
        key="contratos", group="b", name="Contratos",
        tool_line="Modelos de contrato + assinaturas por e-mail", upcoming=True,
    ),
    dict(
        key="cobrancas", group="b", name="Cobranças",
        tool_line="Planilha de mensalidades + lembretes", upcoming=True,
    ),
    dict(
        key="trilhas", group="e", name="Três formatos de trilha", tool_line="Trello ou Notion + planilha",
        problem="Você monta o curso num quadro, mas ainda precisa explicar ao aluno por onde começar e como as aulas se conectam.",
        tools=[("Trello ou Notion", "Ordem dos temas"), ("Planilha", "Etapas e pré-requisitos")],
        benefit="Organize aulas em trilhas.",
        outcome="Adicione suas próprias aulas e dê a possibilidade para seus alunos explorarem suas trilhas e até sugerirem o tema da próxima.",
        media=[("track-forge-canvas", "Mapa livre", "Prévia do Track Forge em mapa livre, com caminhos que se ramificam", "50%"),
               ("track-forge-track", "Abas", "Prévia do Track Forge com tópicos em abas e etapas em uma trilha horizontal", "50%"),
               ("track-forge-list", "Pastas", "Prévia do Track Forge com pastas de tópicos, busca e aulas em lista", "48%")],
        captions={
            "track-forge-canvas": "Mapa livre · Conecte temas e deixe espaço para caminhos diferentes.",
            "track-forge-track": "Trilha em abas · Cada tópico tem etapas em ordem horizontal.",
            "track-forge-list": "Lista em pastas · Agrupe as aulas por tópico para facilitar a busca.",
        },
    ),
    dict(
        key="pratica", group="e", name="Prática e conquistas", tool_line="Google Classroom + controle de progresso",
        problem="A tarefa está na sala virtual. Para o aluno entender o que praticar em seguida ou perceber a própria evolução, você consulta outro controle.",
        tools=[("Google Classroom", "Distribuição e revisão das tarefas"), ("Planilha", "Progresso e marcos do aluno")],
        benefit="Dê ao aluno um próximo desafio.",
        outcome="Crie atividades extras, lições de casa com prazo e outros desafios. Alunos podem conseguir conquistas criadas pelo professor.",
        media=[("track-forge-editor", "Trilha", "Editor do Track Forge com aulas conectadas por caminhos alternativos e agrupadas em regiões", "86%"),
               ("tarefas", "Tarefas", "Entregas de um exercício com prazo e situação de revisão", "42%"),
               ("conquista", "Conquista", "Reconhecimento de uma conquista no portal do aluno", "48%")],
    ),
    dict(
        key="aulas-proprias", group="e", name="Crie suas próprias aulas",
        tool_line="Comprar pacotes + horas de planejamento", upcoming=True,
    ),
    dict(
        key="planos-de-estudo", group="e", name="Planos de estudo personalizados",
        tool_line="Roteiros de estudo + acompanhamento individual", upcoming=True,
    ),
    dict(
        key="plano", group="s", name="Plano de ação individual", tool_line="Questionário + documento por aluno",
        problem="Um aluno precisa negociar prazos em inglês. Você relê a ficha inicial e começa outro documento para transformar esse objetivo em prioridades de estudo.",
        tools=[("Google Forms", "Objetivos e dificuldades relatados pelo aluno"), ("Google Docs", "Plano individual preparado à mão")],
        benefit="Um objetivo com próximos passos.",
        outcome="O questionário reúne objetivos, contexto e dificuldades. A escola revisa o plano antes de publicá-lo. O professor recebe orientações para a aula, e o aluno consulta o plano aprovado no portal.",
        media=[("plano-aluno", "Plano do aluno", "Plano de aprendizagem aprovado no portal do aluno", "45%"),
               ("plano-professor", "Para o professor", "Orientações do plano de ação para a primeira aula e a observação do aluno", "43%")],
    ),
    dict(
        key="flashcards", group="s", name="Revisão com flashcards", tool_line="Google Docs + Quizlet",
        problem="Você anota a correção durante a aula e depois digita a mesma expressão de novo para preparar os cartões.",
        tools=[("Google Docs", "Anotações e correções"), ("Quizlet", "Baralhos feitos por você")],
        benefit="Da correção ao flashcard.",
        outcome="Registre a expressão uma vez. Revise o baralho antes de publicar. Cada aluno pode praticar no próprio portal com o vocabulário que surgiu em aula.",
        media=[("revisao-do-baralho", "Revisão", "Professor revisando os três flashcards da aula sobre negociação de prazos", "42%"),
               ("cartoes", "Flashcards", "Cartão de revisão no portal do aluno", "35%"),
               ("feedback", "Anotações", "Notas compartilhadas de uma aula em grupo e respostas dos alunos", "53%")],
    ),
    dict(
        key="alertas", group="s", name="Alertas de acompanhamento", tool_line="Planilha de frequência + lembretes",
        problem="Uma falta aparece na chamada, uma tarefa vence e o mesmo exercício exige várias tentativas. Em que momento vale chamar o aluno para conversar?",
        tools=[("Planilha", "Presença e tarefas pendentes"), ("Lembretes", "Quem precisa de contato e quando")],
        benefit="Perceba cedo quem precisa de apoio.",
        outcome="Em Student support, os Health alerts sugerem como agir. Várias tentativas com dificuldade podem indicar que vale oferecer prática guiada. Registre o contato e acompanhe a resposta do aluno.",
        media=[("alerta-saude", "Alerta", "Alerta de acompanhamento com recomendação de prática guiada em Student support", "42%"),
               ("suporte", "Ação registrada", "Ação de acompanhamento com responsável, data de revisão e resposta pendente", "43%")],
    ),
    dict(
        key="nivelamento", group="s", name="Testes de nivelamento",
        tool_line="Testes de nível + análise de resultados", upcoming=True,
    ),
    dict(
        key="formacao", group="t", name="Formação de novos professores", tool_line="Slides de formação + exercícios soltos",
        problem="O novo professor assistiu à apresentação da escola. Na primeira aula, ainda precisa decidir como adaptar o exemplo ao nível da turma.",
        tools=[("Google Slides", "Apresentação do método"), ("Forms ou Wordwall", "Exercícios-modelo em outro lugar")],
        benefit="Ajudamos a formar novos professores.",
        outcome="Oferecemos formação para novos professores de idiomas. Ensinamos práticas e metodologias atuais, controle de sala, e muito mais.",
        proof_label="Atividade de formação · Metodologias de ensino",
        media=[("formacao-metodologias-editor", "Editor", "Editor de uma atividade sobre como usar uma lacuna de informação no ensino de idiomas", "34%"),
               ("formacao-metodologias-previa", "Visão do aluno", "Exercício de formação em que o professor escolhe como os alunos podem negociar um horário em duplas", "42%")],
    ),
    dict(
        key="orientacao", group="t", name="Treinamentos corporativos", tool_line="Apresentações + planilha de integração",
        problem="O RH envia os materiais de integração por e-mail e consulta uma planilha para saber quais etapas cada pessoa já concluiu.",
        tools=[("Apresentações", "Conteúdo de integração e treinamento"), ("Planilha", "Acompanhamento de cada pessoa")],
        benefit="O sistema não é só para professores.",
        outcome="Empresas podem contratar o sistema BEST para criar trilhas de onboarding e treinamentos corporativos, específicos para seu caso.",
        proof_label="Trilha de RH · Integração de colaboradores",
        media=[("trilha-rh-onboarding", "Trilha de RH", "Trilha de RH com módulos de integração, entrevistas e feedback e a etapa Conduzir o acolhimento selecionada", "47%")],
        thumbnails={"trilha-rh-onboarding": "trilha-rh-etapas"},
    ),
]

AVAILABLE_COMPARISONS = [item for item in COMPARISONS if not item.get("upcoming")]


ICONS = {
    "lock": '<path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"/><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M12 14v3"/>',
    "open": '<path d="M8 10V7a4.5 4.5 0 0 1 8.6-1.8"/><rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M12 14v3"/>',
    "zoom": '<path d="M14 4h6v6M4 14v6h6m10-16-7 7m-9 9 7-7"/>',
    "document": '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>',
    "cards": '<rect x="4" y="7" width="13" height="12" rx="1.5"/><path d="M8 4h12v12M7 11h7m-7 3h5"/>',
    "tick": '<path d="m4.5 12 5 5L20 6"/>',
}


def svg(key):
    return f'<svg class="ul-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[key]}</svg>'


def plaque(item, mobile=False):
    key, group = item["key"], item["group"]
    emblem = f'<img class="ul-emblem" src="/assets/media/unlock-{group}.webp" alt="" width="78" height="78">'
    classes = "ul-plaque ul-mobile-plaque" if mobile else "ul-plaque"
    if item.get("upcoming"):
        classes += " ul-plaque-upcoming"
        control = ""
        status = '<span class="ul-soon" lang="en">Soon</span>'
    else:
        control = f' data-pick="{key}" aria-controls="ul-solution-{key}"'
        status = f'<span class="ul-check" aria-hidden="true">{svg("tick")}</span>'
    return f'''<button type="button" class="{classes}"{control} disabled>
      <i class="ul-edge" aria-hidden="true"></i><span class="ul-medal" aria-hidden="true">{emblem}<span class="ul-padlock">{svg('lock')}</span></span>
      <span class="ul-plaque-copy"><strong>{escape(item["name"])}</strong><small>{escape(item["tool_line"])}</small></span>
      {status}<i class="ul-sweep" aria-hidden="true"></i>
    </button>'''


def detail(item, last):
    key, group = item["key"], item["group"]
    tool_list = "".join(f'<li><span class="ul-tool-symbol">{svg("document" if i==0 else "cards")}</span><span><b>{escape(name)}</b><small>{escape(use)}</small></span></li>' for i,(name,use) in enumerate(item["tools"]))
    frames = []
    for i, (file, label, alt, crop) in enumerate(item["media"]):
        note = item.get("captions", {}).get(file)
        caption = f'<figcaption class="ul-view-note">{escape(note)}</figcaption>' if note else ""
        thumbnail = item.get("thumbnails", {}).get(file, file)
        full_image = f' data-full-src="/assets/media/{file}.webp"' if thumbnail != file else ""
        frames.append(f'<figure class="ul-frame" data-frame="{i}"{"" if i==0 else " hidden"}>{caption}<button type="button" class="ul-zoom" data-zoom="#ul-img-{key}-{i}" aria-label="Ampliar: {escape(alt)}"><img id="ul-img-{key}-{i}" src="/assets/media/{thumbnail}.webp"{full_image} loading="lazy" decoding="async" alt="{escape(alt)}" style="--ul-crop:{crop}"><span>{svg("zoom")}</span></button></figure>')
    controls = ""
    if len(frames)>1:
        controls=''.join(f'<button type="button" data-frame-pick="{i}" aria-pressed="{str(i==0).lower()}">{escape(frame[1])}</button>' for i,frame in enumerate(item["media"]))
    actions = []
    if key == "formacao":
        actions.append('<button type="button" data-book="formação de professores">Conversar sobre a formação</button>')
    elif key == "orientacao":
        actions.append('<button type="button" class="ul-team-cta" data-book="treinamentos corporativos">Quero treinar minha equipe</button>')
    elif last and group != "t":
        actions.append('<button type="button" data-book>Agendar demonstração</button>')
    action_row = f'<div class="ul-after-actions">{"".join(actions)}</div>' if actions else ""
    label = f'<span>{escape(item["proof_label"])}</span>' if item.get("proof_label") else ""
    nav = f'<div class="ul-frames-nav">{controls}</div>' if controls else ""
    proof_bar = f'<div class="ul-proof-bar">{label}{nav}</div>' if label or nav else ""
    return f'''<article class="ul-item" data-item="{key}" data-letter="{group}" data-view="before" aria-label="{escape(item['name'])}">
      {plaque(item, mobile=True)}
      <div class="ul-sides">
        <div class="ul-side ul-before" data-side="before">
          <p class="ul-status">{svg("lock")} <span>Antes da BEST</span><span class="ul-static-pillar" lang="en">{GROUPS[group][0]}</span></p>
          <h3>Ferramentas que <br>te prendem hoje<span>.</span></h3>
          <p class="ul-desc">{escape(item["problem"])}</p>
          <ul class="ul-tools">{tool_list}</ul>
        </div>
        <div class="ul-side ul-after" data-side="after" id="ul-solution-{key}">
          <p class="ul-status">{svg("open")} <span>Com a BEST</span></p>
          <h3>{escape(item["benefit"])}</h3><p class="ul-desc">{escape(item["outcome"])}</p>{action_row}
          <div class="ul-proof">{proof_bar}{''.join(frames)}</div>
        </div>
      </div>
    </article>'''


def unlock_console(standalone=False):
    tabs = "".join(f'<button type="button" class="ul-tab" data-group="{key}" aria-label="{key.upper()} · {short}"><b>{key.upper()}</b><span lang="en">{short}</span></button>' for key,(short,_,__) in GROUPS.items())
    groups = []
    for key, (_, name, desc) in GROUPS.items():
        blocks = [c for c in COMPARISONS if c["group"]==key]
        groups.append(f'''<div class="ul-group" data-list="{key}" id="ul-group-{key}" aria-label="{name}">
          <div class="ul-group-head"><div><h3>{name}</h3><p>{desc}</p></div><i aria-hidden="true"></i></div>
          <div class="ul-plaques">{''.join(plaque(c) for c in blocks)}</div></div>''')
    items = "".join(
        f'<div class="ul-upcoming-row">{plaque(item, mobile=True)}</div>'
        if item.get("upcoming") else detail(item, item == AVAILABLE_COMPARISONS[-1])
        for item in COMPARISONS
    )
    marks = "".join(f'<i data-mark="{c["key"]}"></i>' for c in AVAILABLE_COMPARISONS)
    h = 'h1' if standalone else 'h2'
    total = len(AVAILABLE_COMPARISONS)
    return f'''<section class="unlock" id="desbloqueios" aria-labelledby="ul-title">
      <header class="ul-intro"><div class="shell">
        <{h} id="ul-title">Veja o que o sistema <em>BEST</em> reúne em um só lugar.</{h}>
        <p class="ul-lead">Importe ou crie sua agenda, organize suas aulas em trilhas, habilite conquistas e muito mais. Chega de depender de várias soluções. Aqui você encontra um sistema completo, que possibilita professores e escolas a trabalhar de forma mais eficiente e trazer mais valor para seus alunos.</p>
      </div></header>
      <div class="ul-tour" data-layout="static"><div class="ul-pin"><div class="shell ul-shell">
        <div class="ul-board"><div class="ul-rail">
          <div class="ul-keybar" aria-label="Áreas BEST">{tabs}</div>
          <div class="ul-mobile-progress"><span data-count>0 de {total} desbloqueios</span><a data-skip href="#depois-dos-desbloqueios">Pular comparações</a></div>
          <div class="ul-bay" aria-hidden="true"><div class="ul-bay-wires"></div>
            <img class="ul-bay-art" src="/assets/media/unlock-b.webp" width="384" height="384" alt=""><div class="ul-bay-scale"></div></div>
          <div class="ul-directory">{''.join(groups)}</div>
        </div>
        <div class="ul-inspector">{items}</div></div>
        <div class="ul-footer"><div class="ul-count"><span class="ul-leds" aria-hidden="true">{marks}</span><span data-count>0 de {total} desbloqueios</span></div><a data-skip href="#depois-dos-desbloqueios">Pular comparações</a></div>
      </div></div></div>
      <div class="ul-tooltip" id="ul-unlock-tip" role="tooltip" hidden></div>
      <p class="ul-sr" role="status" aria-live="polite" data-announcement></p>
    </section>'''
