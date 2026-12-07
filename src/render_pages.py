from hero_showcase import hero_showcase
from hashlib import sha256
import re
from html import escape
from pathlib import Path
from urllib.parse import quote
from hero_demo import HERO_SUBTITLE, hero_demo
from hero_icons import ICONS as SHARED_ICONS
from cyber_components import cyber_sections, metric

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent
# Version ES module dependencies too: HTML query strings do not invalidate imports.
orbit_modules = sorted((OUT / 'assets' / 'orbit').glob('*.js'))
import_pattern = re.compile(r"(from\s+['\"])(\./[^'\"?]+\.js)(?:\?v=[^'\"]+)?(['\"])")
canonical = {p: import_pattern.sub(r'\1\2\3', p.read_text()) for p in orbit_modules}
module_version = sha256(''.join(canonical.values()).encode()).hexdigest()[:12]
for path, source in canonical.items():
    path.write_text(import_pattern.sub(lambda m: f'{m[1]}{m[2]}?v={module_version}{m[3]}', source))

PAGES = {
    "circuito": ("Circuito", "/circuito.html", "O loop do professor", "#percurso", "Um circuito para a próxima aula"),
}


def versioned_asset(filename):
    data = (OUT / "assets" / filename).read_bytes()
    if filename.endswith((".css", ".js")):
        data = data.replace(b"\r\n", b"\n")
    digest = sha256(data).hexdigest()[:12]
    return f"/assets/{filename}?v={digest}"


def icon(name):
    shapes = {
        "calendar": '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7 3v5m10-5v5M4 10.5h16"/>',
        "grid": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        "play": '<path d="M8 4.5 19 12 8 19.5z"/>',
        "close": '<path d="m5 5 14 14M19 5 5 19"/>',
        "zoom": '<path d="M14 4h6v6M4 14v6h6M19.5 4.5l-6 6m-9 9 6-6"/>',
        "pause": '<path d="M8 5v14m8-14v14"/>',
        "aperture": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.25"/><path d="m12 3 4.9 6.8M21 12l-6.9 5.2M12 21l-5.1-7M3 12l7-5"/>',
        "clock": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>',
        "book": '<path d="M3 5h5c2.2 0 3.4.7 4 2.1C12.7 5.7 14 5 16 5h5v14h-5q-3.1 0-4 1.6-1-1.6-4-1.6H3z"/><path d="M12 7v13"/>',
        "move": '<path d="M8 4v16m8-16v16"/>',
        "check": '<path d="m4 12 5 5L20 6"/>',
        "portal": '<rect x="2.5" y="4" width="19" height="14" rx="2"/><path d="M8 21h8m-4-3v3M3 8h18"/>',
        "report": '<path d="M4 3v17h17M8 16v-5m5 5V6m5 10V9"/>',
        "wallet": '<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7m0 5h-5v5h5"/>',
        "invite": '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 20v-2a6.5 6.5 0 0 1 13 0v2M19 7v7m-3.5-3.5h7"/>',
        "rules": '<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
        "signed-contract": '<path d="M6 2.5h8l4.5 4.5v4M14 3v5h4M6 2.5v18h8M9 12h4m-4 4h2m3 1 2.5 2.5 5-6"/>',
    }
    shape = shapes[name] if name in shapes else SHARED_ICONS[name]
    return f'<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{shape}</svg>'


def pricing():
    plans = [
        ("free", "Free", "Para começar a organizar suas aulas particulares.", "R$ 0", [
            ("group", "Atenda até 4 alunos ativos."),
            ("calendar", "Organize sua agenda e registre a presença dos alunos."),
            ("track", "Monte uma lista de aulas na ordem em que o aluno vai estudar."),
            ("signed-contract", "Use até 2 modelos de contrato da BEST para seus alunos."),
            ("report", "Escreva um relatório mensal para cada aluno."),
            ("portal", "Seu aluno tem um portal próprio para consultar as próximas aulas, a frequência e os feedbacks."),
        ]),
        ("pro", "Professor Solo", "Para quem dá aulas por conta própria e quer ampliar sua carteira de alunos.", "Sob consulta", [
            ("group", "Sem limite de alunos ativos."),
            ("calendar", "Organize aulas individuais e em turma na sua agenda."),
            ("track", "Organize as aulas em listas, sequências ou mapas visuais."),
            ("signed-contract", "Personalize os contratos que você envia aos alunos."),
            ("report", "Use IA para preparar o rascunho do relatório mensal e revise o texto."),
            ("wallet", "Acompanhe mensalidades, registre pagamentos e veja quem está com parcelas em atraso."),
        ]),
        ("school", "Escola", "Para quem coordena vários professores e suas turmas.", "Sob consulta", [
            ("group", "Acompanhe os alunos por professor e organize as turmas."),
            ("calendar", "Veja em uma única agenda quais professores estão livres para receber um novo aluno."),
            ("track", "Publique sequências de aulas e mapas de estudo da escola."),
            ("signed-contract", "Emita contratos para alunos e professores."),
            ("invite", "Convide professores para a escola, cada um com seu próprio acesso."),
            ("rules", "Defina prazos e limites de remarcação para toda a escola."),
        ]),
    ]
    cards = []
    plan_links = []
    for key, name, description, price, benefits in plans:
        card_id = f"plano-{key}"
        plan_links.append(f'<a href="#{card_id}">{name}</a>')
        features = "".join(f'<li>{icon(symbol)}<span>{benefit}</span></li>' for symbol, benefit in benefits)
        if key == "free":
            label = "Começar no Free"
            href = "https://portal.bestcourse.com.br/create-school?plan=free"
        else:
            label = f"Consultar {name} no WhatsApp"
            message = f"Olá, Felipe! Quero saber o valor e como ativar o Plano {name} do BEST."
            href = f"https://wa.me/5511999324853?text={quote(message)}"
        action = f'<a class="plan-action" data-plan="{key}" href="{escape(href)}">{label}</a>'
        cards.append(f'<article class="plan-card" id="{card_id}" tabindex="-1" aria-labelledby="{card_id}-title"><h3 id="{card_id}-title">{name}</h3><p class="plan-audience">{description}</p><p class="plan-price">{price}</p><ul class="plan-benefits">{features}</ul>{action}</article>')
    return f"""<section id="planos" class="plan-section" aria-labelledby="planos-title"><div class="shell">
      <h2 id="planos-title">BEST planos</h2>
      <nav class="plan-jumps" aria-label="Ir para um plano">{''.join(plan_links)}</nav>
      <div class="plan-grid">{''.join(cards)}</div>
    </div></section>"""


def brand():
    return '<span class="brand-icon" aria-hidden="true"></span><span class="wordmark">BEST</span><span class="brand-system">Sistema</span>'


def header(key):
    if key == "circuito":
        plans_link = '<a href="#planos">Planos</a>'
        section_links = [
            '<a href="#aula">O sistema</a>',
            '<a href="#historia-da-best">Nossa história</a>',
            '<a href="#recursos" data-explore>Recursos</a>',
            plans_link,
            '<a href="#roadmap-title">Próximas atualizações</a>',
        ]
        return f'''<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="mast mast-chosen"><div class="shell mast-chosen-inner">
  <a class="brand" href="#aula" aria-label="BEST — início"><span class="wordmark">BEST</span></a>
  <nav class="mast-section-links" aria-label="Navegação principal">
    {''.join(section_links)}
  </nav>
  <a class="mast-plans" href="#planos">Planos</a>
  <a class="mast-start" href="https://portal.bestcourse.com.br/">Entrar</a>
  <details class="mast-menu">
    <summary>Menu</summary>
    <nav aria-label="Outras seções">{''.join(link for link in section_links if link != plans_link)}</nav>
  </details>
</div></header>'''
    name, url, anchor_text, anchor_url, _ = PAGES[key]
    demo = '' if key == "circuito" else '\n    <button class="header-demo" type="button" data-book aria-label="Agendar demonstração"><span class="full-label">Agendar demonstração</span><span class="short-label" aria-hidden="true">Agendar demo</span></button>'
    navigation = '' if key == "circuito" else f'<nav class="mast-nav" aria-label="Navegação principal"><a class="nav-anchor" href="{anchor_url}">{anchor_text}</a>{demo}</nav>'
    return f'''
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="mast"><div class="shell mast-inner">
  <a class="brand" href="/" aria-label="BEST Sistema — início">{brand()}</a>
{navigation}
</div></header>'''


def footer(key):
    prefix = "" if key == "circuito" else "/"
    main = f'''<div class="foot-main">
        <a class="brand" href="{prefix}#aula" aria-label="BEST Sistema — início">{brand()}</a>
        <nav aria-label="Navegação do rodapé">
          <a href="{prefix}#aula">O sistema</a>
          <a href="{prefix}#historia-da-best">Nossa história</a>
          <a href="{prefix}#desbloqueios">Recursos</a>
          <a href="{prefix}#roadmap-title">Próximas atualizações</a>
          <button type="button" data-book>Agendar demonstração</button>
        </nav>
      </div>
      <div class="foot-divider" aria-hidden="true"></div>''' if key != "circuito" else ""
    return f'''<footer class="foot foot-centered{' foot-compact' if key == 'circuito' else ''}"><div class="shell">{main}
      <div class="foot-bottom">
        <p>© 2026 BEST. Todos os direitos reservados.</p>
        <a class="foot-contact" href="https://wa.me/5511999324853" target="_blank" rel="noopener" aria-label="Falar com a BEST no WhatsApp, abre em outra aba">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-4.9A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="m8.2 7.3 1.6-.3 1 2.4-1.1.9a8 8 0 0 0 3.9 3.9l.9-1.1 2.4 1-.3 1.6c-.2 1-1.3 1.3-2.2 1.1-3.5-.9-6.2-3.6-7.1-7.1-.2-.9.1-2 1.1-2.2"/></svg>
          <span>WhatsApp</span>
        </a>
      </div>
    </div></footer>'''


def dialogs(has_unlock):
    pillar_interests = '''
    <label><input type="radio" name="interest" value="apoio e acompanhamento de alunos"> Apoio e acompanhamento de alunos</label>
    <label><input type="radio" name="interest" value="formação de professores"> Formação de professores</label>
    <label><input type="radio" name="interest" value="treinamentos corporativos"> Treinamentos corporativos</label>''' if has_unlock else ""
    return f'''
<dialog id="booking" class="pop" aria-labelledby="booking-title"><div class="pop-body">
  <button class="pop-close" aria-label="Fechar" type="button" data-close>{icon("close")}</button>
  <p class="eyebrow" data-contact-purpose>Demonstração do BEST</p><h2 id="booking-title">O que você quer ver?</h2>
  <p data-contact-detail>Escolha o assunto para combinar um horário com Felipe pelo WhatsApp.</p>
  <fieldset id="interests"><legend>Meu foco</legend>
    <label><input type="radio" name="interest" value="Plano Professor Solo"> Plano Professor Solo</label>
    <label><input type="radio" name="interest" value="Plano Escola"> Plano Escola</label>
    <label><input type="radio" name="interest" value="preparo das aulas" checked> Preparo das aulas</label>
    <label><input type="radio" name="interest" value="Track Forge"> Track Forge</label>
    <label><input type="radio" name="interest" value="gestão de professores"> Gestão de professores</label>{pillar_interests}
  </fieldset>
  <a class="primary" id="contact-link" href="https://wa.me/5511999324853?text=Ol%C3%A1%2C%20Felipe%21%20Quero%20agendar%20uma%20demonstra%C3%A7%C3%A3o%20do%20BEST." target="_blank" rel="noopener">Continuar no WhatsApp</a>
</div></dialog>
<dialog id="film" class="media-dialog" aria-labelledby="film-title"><div class="media-bar"><strong id="film-title">Uma atividade, dois contextos</strong><button type="button" data-close aria-label="Fechar vídeo">{icon("close")}</button></div>
  <video id="prep-film" controls playsinline preload="none" poster="/assets/media/atividade.webp"><source src="/assets/media/preparo.mp4" type="video/mp4"><track kind="captions" srclang="pt-BR" label="Português" src="/assets/media/preparo.vtt" default></video>
  <p>Gravação do Exercises Lab com dados de demonstração. O professor adapta a atividade e confere a resposta na visão do aluno.</p>
</dialog>
<dialog id="lightbox" class="media-dialog" aria-labelledby="light-title"><div class="media-bar"><strong id="light-title">Tela do sistema</strong><button type="button" data-close aria-label="Fechar imagem">{icon("close")}</button></div>
  <img id="light-img" alt=""><p>Captura do BEST com dados de demonstração.</p>
</dialog>'''


for key, (label, _, _, _, description) in PAGES.items():
    body = (ROOT / "pages" / (key + ".html")).read_text()
    cyber = key in ("circuito", "pulso", "modulo")
    if cyber:
        body = cyber_sections(body, key, icon)
    elif key == "ritmo":
        body = body.replace("{{metric}}", metric())
    has_unlock = key in ("desbloqueios", "circuito")
    if key == "circuito":
        body = body.replace("{{pricing}}", pricing())
        body = body.replace("{{hero_demo}}", hero_demo())
        body = body.replace("{{hq_story}}", (ROOT / "pages" / "historia.html").read_text())
        body = body.replace("{{comic_stylesheet}}", versioned_asset("quadrinhos/edicao.css"))
        body = body.replace("{{orbit_experience}}", (ROOT / "pages" / "orbit-experience.html").read_text())
    for item in ("play", "calendar", "zoom", "pause", "aperture", "clock", "book", "move", "check", "close"):
        body = body.replace("{{" + item + "}}", icon(item))
    styles = ["cyber"] if cyber or key == "desbloqueios" else []
    if key != "desbloqueios":
        styles.append(key)
    if key == "circuito":
        styles.extend(["hero-demo", "hero-award", "hero-features", "best-story", "section-grain", "orbit/experience", "pricing"])
    style_urls = [versioned_asset(f"{sheet}.css") if sheet in ("circuito", "unlock", "best-story", "hero-demo", "hero-features", "section-grain", "orbit/experience", "pricing") else f"/assets/{sheet}.css" for sheet in styles]
    style = "".join(f'<link rel="stylesheet" href="{url}">' for url in style_urls)
    scripts = ['vendor/gsap.min','common']
    if key in ("ritmo", "pulso", "modulo"):
        scripts.append("metric")
    if cyber:
        scripts.append("signal")
        if key != "circuito":
            scripts.append("route")
    if key == "circuito":
        scripts.extend(["hero-features", "hero-demo", "demo-topic", "roadmap"])
    if key not in ("circuito","desbloqueios"):
        scripts.append(key)
    script_urls = [versioned_asset(f"{script}.js") if has_unlock and script in ("common", "signal", "roadmap", "best-story", "quadrinhos/leitura", "professor-loop", "hero-demo", "hero-features") else f"/assets/{script}.js" for script in scripts]
    tags = ''.join(f'<script src="{url}" defer></script>' for url in script_urls)
    if key == "circuito":
        tags += (f'<script defer src="{versioned_asset("landing-sections.js")}"'
                 f' data-story="{versioned_asset("best-story.js")}" data-reader="{versioned_asset("quadrinhos/leitura.js")}"'
                 f' data-explorer="{versioned_asset("orbit/orbit-demo.js")}"></script>')
    theme = dict(desbloqueios='#1b191a', caderno='#f7f5ed', estudio='#121712', ritmo='#1629ad', circuito='#100f0e', pulso='#16091c', modulo='#e9e8ef')[key]
    page_title = f'{label} · BEST Sistema para professores'
    page_description = f'{description}. Explore o preparo de aulas, o Track Forge e a gestão de turmas no BEST.'
    if key == "circuito":
        page_title = 'BEST · Sistema para professores e escolas'
        page_description = HERO_SUBTITLE
    back_top = '<button class="back-to-top" type="button" aria-label="Voltar ao topo" title="Voltar ao topo" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button>' if key == "circuito" else ""
    page = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="{theme}">
<title>{escape(page_title)}</title><meta name="description" content="{escape(page_description)}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="preload" as="font" type="font/woff" href="/assets/fonts/ChakraPetch.woff" crossorigin><link rel="stylesheet" href="{versioned_asset('common.css')}">{style}{tags}</head>
<body class="{key}{' cyber' if cyber or key == 'desbloqueios' else ''}">{header(key)}<main id="conteudo">{body}</main>{footer(key)}{back_top}{dialogs(has_unlock)}</body></html>'''
    if key == "circuito":
        (OUT / "hero-anterior.html").write_text(page)
        mini_styles = ''.join(f'<link rel="stylesheet" href="{versioned_asset(name + ".css")}">' for name in ("common", "circuito", "hero-demo", "hero-award", "hero-features", "demo-interactive"))
        mini_scripts = ''.join(f'<script src="{versioned_asset(name + ".js")}" defer></script>' for name in ("vendor/gsap.min", "hero-features", "hero-demo", "demo-interactive"))
        mini = hero_demo().replace('class="fh-demo"', 'class="fh-demo" data-interactive')
        (OUT / "demo-interativo.html").write_text(f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Experimente o BEST</title>{mini_styles}{mini_scripts}</head><body class="circuito mini-system">{mini}</body></html>')
        page = page.replace('<head>', f'<head><script src="{versioned_asset("page-start.js")}"></script>')
        savings = (ROOT / "pages" / "economia.html").read_text()
        page = page.replace(hero_demo(), hero_showcase() + "\n" + savings)
        page = page.replace('</head>', f'<link rel="stylesheet" href="{versioned_asset("savings.css")}"><script src="{versioned_asset("savings.js")}" defer></script></head>')
        page = page.replace('</head>', f'<link rel="stylesheet" href="{versioned_asset("hero-showcase.css")}"><script src="{versioned_asset("hero-showcase.js")}" defer></script></head>')
        for script in ("hero-features", "hero-demo", "demo-topic"):
            page = page.replace(f'<script src="{versioned_asset(script + ".js")}" defer></script>', '')
            page = page.replace(f'<script src="/assets/{script}.js" defer></script>', '')
    (OUT / (key + ".html")).write_text(page)
    if key == "circuito":
        (OUT / "index.html").write_text(page)
