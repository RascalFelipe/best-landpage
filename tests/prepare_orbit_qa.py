"""Create temporary browser checks. Remove root _qa-orbit*.html before publishing."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
shim = '''<script>
window.__qaErrors=[];
window.addEventListener('error',event=>window.__qaErrors.push(event.message));
window.addEventListener('unhandledrejection',event=>window.__qaErrors.push(String(event.reason)));
const nativeMatchMedia=window.matchMedia.bind(window);
window.matchMedia=query=>query==='(prefers-reduced-motion: reduce)'?{matches:true,media:query,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:nativeMatchMedia(query);
</script>'''
page = (root / 'index.html').read_text().replace('<head>', '<head>' + shim, 1)
(root / '_qa-orbit-page.html').write_text(page)
(root / '_qa-orbit.html').write_text((root / 'tests/orbit-integration.html').read_text())
