# BEST landing page

The approved Portuguese landing page for BEST, with the typing introduction, animated product cards, interactive system demo, story, loop-to-orbit feature explorer, and planned updates.

## Hosting

GitHub Pages serves the committed files from the repository root. `CNAME` keeps the custom domain **bestcourse.com.br**. `.nojekyll` ensures that the static demo files are served without Jekyll processing. Publishing does not require a build workflow or backend credentials.

The page uses root-relative asset paths, so preview it at a server root, not under a repository-name URL prefix.

## Editing and previewing

- `src/pages/circuito.html` and `src/pages/historia.html`: page sections and the story.
- `src/hero_showcase.py`: current hero markup.
- `src/hero_demo.py`: original hero and the interactive demo markup.
- `src/pages/orbit-experience.html` and `assets/orbit/`: the loop, merge animation, orbit explorer, feature modals, and their isolated assets.
- `assets/`: editable CSS and JavaScript, fonts, illustrations, and media.
- `src/render_pages.py`: standard-library Python generator for the HTML pages.
- `demo/`: prebuilt, browser-only product demo, using example data.

After editing the Python or page templates, or changing a versioned CSS/JS asset, regenerate the committed HTML:

```sh
python -B src/render_pages.py
```

Preview the repository root with any static web server. For example:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/`. No npm installation is needed to generate or serve the landing page.

`hero-anterior.html` preserves the earlier hero for comparison. `demo-interativo.html` is loaded by the current hero's demo modal. `circuito.html` is an alias of the main page.

## Product demo source

The optional sources and adapters for the bundled product demo are in `src/demo/`. They were built against BEST-System commit `087e1cf1b2bb5793344a9af8ac172567281b6585`. The regular landing-page build does not rebuild this bundle.

To rebuild it, use a compatible BEST-System checkout with its dependencies installed, then run:

```sh
node src/demo/build.cjs /absolute/path/to/BEST-System
python -B src/render_pages.py
```

Follow BEST-System's own `AGENTS.md` and `docs/verification.md` when changing or updating its product code. Commit the resulting `demo/` output along with the adapter changes.

## Verification before publishing

1. Regenerate the HTML and check `git diff --check`.
2. Open the page at desktop and mobile widths; verify that there is no horizontal page overflow.
3. Watch the introduction. “Várias plataformas.”, “Professor enrolado.”, and “Os sinais surgem.” type on separate lines. The fourth line pauses at “Alunos satisf”, erases “satisf”, and types “frustrados.” after “Alunos ”. The fifth line pauses at “Mais um aluno entr”, blinks the cursor, erases “entr”, and types “desistiu.”. All five lines clear, then “Não perca mais tempo” and “Nem alunos.” type. In the following eight seconds, the twelve icons stretch along the tilted accretion disk as the camera flies through its shadow. BEST emerges through a moving optical lens and settles before the main headline appears. Check the skip button, offscreen pause, deep links, and reduced motion. Regenerate the disk and its moving gas texture with `python src/artwork/black_hole.py` (NumPy and Pillow). The page generator only needs Python’s standard library.
4. Open the interactive demo, change portals, register the sample class, and inspect the result in the student portal. Close the modal with its button and Escape.
5. Drag the savings slider in both directions, reverse mid-count, and check the one-month (10 h, R$ 60) and six-month (60 h, R$ 360) totals. Reduced motion should update immediately. Check navigation, orbit feature modals, roadmap dragging, the contact modal, and the back-to-top control. Check browser errors and missing assets.
6. After updating `main`, verify the existing GitHub Pages deployment and the custom domain.

### Loop-to-orbit integration checks

Run `python -B tests/prepare_orbit_qa.py`, serve the repository root, and open `/_qa-orbit.html`. Run the checks at each supplied desktop and mobile width. The fixture uses reduced motion to verify section offsets, navigation, scroll locking, initially empty category checklists, all four modals, feature screenshots, discovery check marks, replay, and the skip destination. Remove the generated `_qa-orbit.html` and `_qa-orbit-page.html` before publishing; both are ignored by Git.

Also check the regular page with motion enabled: the colored icons and text collapse into the teacher, the B invitation appears, and clicking B reveals the orbit explorer. The four letters stay fixed while small dots orbit. Visiting all four categories releases the page scroll; “Pular esta parte” always bypasses the experience and focuses the real planned-updates section. Discovery counts persist, but category completion starts empty on a new page load and resets on replay.

The explorer sits outside the comic's sticky container. Its scroll lock retains the section's document offset, including layout changes in the story above it. Direct navigation to planned updates bypasses the animation. The existing hero, product-demo bundle, and savings module are separate from this experience.

## Current integration points

The approved design intentionally leaves **Entrar** disabled, with the “Acesso ao sistema em breve” hint. Set its final production-system destination when login is ready. **Quero usar o sistema** opens the contact dialog and continues to the configured BEST WhatsApp number.

Imported from the approved BEST landing-page source at commit `45710d62fb5d4726cbe7ea608564c22344842094`. The previous production landing page remains in Git history, immediately before this replacement.
