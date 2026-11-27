const fs=require('node:fs');
const path=require('node:path');
const portuguese=require('./forge-pt.json');

// Keep BEST-System's editor and renderers as the source of behavior. These
// adapters are applied only to the Site build at the revision in build.cjs.
function edit(source,from,to) {
  if (!source.includes(from)) throw Error('Review the Track Forge demo adapter: '+String(from).slice(0,80));
  return source.replace(from,to);
}
function adaptEditor(source) {
  source=edit(source,'const track = isOrderedLayout(draft.graph);',
    'const {allow,warning,dismiss}=useDemoCapacity();\n  const track = isOrderedLayout(draft.graph);');
  source=edit(source,'const change = useCallback((next: WorldGraph) => {',
    'const change = useCallback((next: WorldGraph) => {\n    if (!allow(next)) return;');
  source=edit(source,'}, [requireSequentialGates]);','}, [requireSequentialGates,allow]);');
  source=edit(source,'const next = history.current[direction](current.current);',
    'const next = history.current[direction](current.current);\n    if (!allow(next)) return;');
  source=edit(source,'`${count} lesson${count === 1 ? "" : "s"} added to your draft. Press Save to keep these changes.`',
    '`${count} ${count === 1 ? "aula importada" : "aulas importadas"}. Selecione Salvar para registrar as alterações.`');
  const guards=[
    ['    bounds?: ClusterBounds,\n  ) {','kind'],
    ['function addTrackNode(clusterId: string) {','"node"'],
    ['function addNode() {','"node"'],
    ['function addCluster() {','"cluster"'],
  ];
  for (const [signature,kind] of guards)
    source=edit(source,signature,signature+'\n    if (!allow(current.current,'+kind+')) return;');
  source=edit(source,'onClick={() => setMode(item)}',
    'onClick={() => { if ((item==="node" || item==="cluster") && !allow(current.current,item)) return; setMode(item); }}');
  source=edit(source,'const imported = readRecovery(await file.text());',
    'const imported = readRecovery(await file.text());\n                if (!allow(imported)) return;');
  source=edit(source,'onImport={(next, count) => {','onImport={(next, count) => {\n              if (!allow(next)) throw new LocalUserError(limitMessage(next));');
  source=edit(source,'<header className="world-heading">',
    '<DemoLimitAlert warning={warning} dismiss={dismiss}/>\n      <header className="world-heading">');
  source=edit(source,'</p>\n        </div>\n        <span className="world-compass">',
    '</p>\n          {!preview && <DemoBudget graph={graph}/>}\n        </div>\n        <span className="world-compass">');
  source=edit(source,'{graph.nodes.length.toLocaleString()} / 1,500 nodes · Drag canvas to pan · Drag nodes to move',
    'Arraste o mapa para navegar ou arraste um nó para movê-lo.');
  source=edit(source,'<WorldTrack graph={preview','<WorldTrack pt graph={preview');
  source=edit(source,'<WorldJourney compact onOpen','<WorldJourney compact locale="pt-BR" onOpen');
  source=edit(source,'<WorldLessonScreen node={previewLessonNode}', '<WorldLessonScreen locale="pt-BR" node={previewLessonNode}');
  source=edit(source,'{value[0].toUpperCase() + value.slice(1)}','{{initial:"Inicial",growing:"Em andamento",advanced:"Avançado"}[value]}');
  source=source.replace(/<option key=\{t\}>\s*\{t\}\s*<\/option>/g,
    '<option key={t} value={t}>{{progression:"Progressão",recommended:"Recomendada",reentry:"Reentrada"}[t]}</option>');
  return 'import {useDemoCapacity,DemoBudget,DemoLimitAlert} from "best-playable/track-budget";\nimport {limitMessage} from "best-playable/track-limits";\n'+source;
}

function adapt(file,source) {
  switch(path.basename(file)) {
    case 'WorldEditor.tsx': return adaptEditor(source);
    case 'WorldRenderer.tsx': {
      const kept=edit(source,'onNodeClick={(_, n) => onSelect(n.id)}',
        'onNodeClick={(_, n) => { if (!(editing && mode === "node" && index.clusters.has(n.id))) onSelect(n.id); }}');
      return edit(kept,'"controls.fitView.ariaLabel":','"controls.zoomIn.ariaLabel":"Ampliar mapa", "controls.zoomOut.ariaLabel":"Reduzir mapa", "controls.fitView.ariaLabel":');
    }
    case 'WorldNode.tsx':
      return edit(source,'<span className="world-node-label">{unknown ? "" : node.title}<small>',
        '<span className="world-node-label"><span className="demo-node-name">{unknown ? "" : node.title}</span><small>')
        .replace('aria-pressed={Boolean(selected)} aria-label=', 'title={unknown ? undefined : node.title} aria-pressed={Boolean(selected)} aria-label=');
    case 'NodeUseIcon.tsx':
      // Use the teacher portal's existing Lessons pictogram for vocabulary.
      return edit(edit(source,'Braces, Languages,','Braces, BookOpen,'),'vocabulary: Languages','vocabulary: BookOpen');
    case 'LessonImportPanel.tsx': {
      const guarded=edit(source,'const next = importLessonNodes(',
        'if (mode==="create") { const message=importLimitMessage(graph,selected.length); if (message) { setError(message); return; } }\n      const next = importLessonNodes(');
      const notice=edit(guarded,'{withErrorCode(error || review.error || "")}','{error && error === importLimitMessage(graph,selected.length) ? error : withErrorCode(error || review.error || "")}');
      return 'import {importLimitMessage} from "best-playable/track-limits";\n'+edit(notice,'`Add ${selected.length} node${selected.length === 1 ? "" : "s"} to draft`',
        '`Adicionar ${selected.length} ${selected.length === 1 ? "nó" : "nós"} ao rascunho`');
    }
    case 'ClusterInspector.tsx':
      return edit(source,'<option key={t}>{t}</option>','<option key={t} value={t}>{{gold:"Dourado",sage:"Verde",blue:"Azul",clay:"Terracota"}[t]}</option>')
        .replace('Region {key}\n','{key==="width"?"Largura da região":"Altura da região"}\n');
    default: return source;
  }
}

// Translate authored UI strings at build time. Never run a DOM translator on
// lesson names, learner content, input values, identifiers or visitors' drafts.
const textOnly=new Set(['lessons','eligible','unavailable','of']);
function localizedSource(ts,file,source) {
  const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  const replacements=[];
  const importLibrary=file.includes('/world/import/');
  function visit(node) {
    const jsxText=ts.isJsxText(node);
    const template=ts.isTemplateHead(node)||ts.isTemplateMiddle(node)||ts.isTemplateTail(node);
    if (jsxText||template||ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)) {
      const raw=node.text;
      const key=raw.trim().replace(/\s+/g,' ');
      if (Object.hasOwn(portuguese,key) && (!textOnly.has(key) || jsxText)
        && (!importLibrary || key.includes(' ') || key==='Lessons' || key==='Sheet')) {
        const leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];
        const value=leading+portuguese[key]+trailing;
        let start=jsxText?node.pos:node.getStart(ast), end=node.end, text=value;
        if (template) {
          start+=1;
          end-=ts.isTemplateTail(node)?1:2;
        } else if (!jsxText) {
          text=JSON.stringify(value);
          if (ts.isJsxAttribute(node.parent)) text='{'+text+'}';
        }
        replacements.push({start,end,text});
      }
    }
    ts.forEachChild(node,visit);
  }
  visit(ast);
  for (const {start,end,text} of replacements.reverse()) source=source.slice(0,start)+text+source.slice(end);
  return source;
}
exports.installForge=(build,system)=>{
  const ts=require(require.resolve('typescript',{paths:[system]}));
  build.onResolve({filter:/^best-playable\//},args=>{
    const name=args.path.slice('best-playable/'.length);
    return {path:path.join(__dirname,name+(name==='track-budget'?'.tsx':'.ts'))};
  });
  build.onLoad({filter:/modules\/(?:world\/(?:editor\/|renderer\/|import\/|domain\/(?:node-types|validation-issues)|runtime\/world-state)|lessons\/lesson-picker|activities\/editor\/(?:ActivityPicker|NodePlanEditor)).*\.tsx?$/},args=>{
    const source=adapt(args.path,fs.readFileSync(args.path,'utf8'));
    return {loader:args.path.endsWith('.tsx')?'tsx':'ts',contents:localizedSource(ts,args.path,source)};
  });
};
