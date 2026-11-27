/* Build from BEST-System main at 087e1cf1b2bb5793344a9af8ac172567281b6585.
   Run node src/demo/build.cjs /path/to/BEST-System after installing its dependencies. */
const fs=require('node:fs'),path=require('node:path');
const site=path.resolve(__dirname,'../..'),system=path.resolve(process.argv[2]),out=path.join(site,'demo');
const dep=name=>require(require.resolve(name,{paths:[system]}));
const esbuild=dep('esbuild');
const overrides={
  'lib/client-auth':'transport.ts','components/portal-link':'links.tsx','modules/tenancy/client':'school.ts',
  'modules/teachers/school-calendar-realtime':'school.ts','modules/tenancy/service-boundary':'school.ts'
};
const product={
  name:'portal-demo',
  setup(build){
    build.onResolve({filter:/^next\/navigation$/},()=>({path:path.join(__dirname,'navigation.ts')}));
    build.onResolve({filter:/^(@\/|\.)/},args=>{
      const base=args.path.startsWith('@/')?path.join(system,args.path.slice(2)):path.resolve(args.resolveDir,args.path);
      const rel=path.relative(system,base).replace(/\.(?:tsx?|js)$/,'');
      if(rel==='modules/world/runtime/draft-save' && args.importer!==path.join(__dirname,'draft-save.ts'))
        return {path:path.join(__dirname,'draft-save.ts')};
      if(overrides[rel])return {path:path.join(__dirname,overrides[rel])};
      if(!args.path.startsWith('@/'))return;
      const file=[base,...['.ts','.tsx','.json','.js','/index.ts','/index.tsx'].map(s=>base+s)].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());
      return file?{path:file}:undefined;
    });
    require('./forge-adapter.cjs').installForge(build,system);
    build.onLoad({filter:/modules\/lessons\/lesson-types\.ts$/},args=>{
      // The sample handouts live in the same static Site as the playable scene.
      const localHandout='url.origin === location.origin && url.pathname === "/demo/material.html" && url.searchParams.has("lesson")';
      const src=fs.readFileSync(args.path,'utf8')
        .replace('const fileId =', 'if ('+localHandout+') return "demo:" + url.searchParams.get("lesson");\n  const fileId =')
        .replace('const url = new URL(value);\n    return url.protocol',
          'const url = new URL(value);\n    if ('+localHandout+') return true;\n    return url.protocol');
      return {loader:'ts',contents:src};
    });
  }
};
async function build(){
  fs.mkdirSync(out,{recursive:true});
  const result=await esbuild.build({entryPoints:{portal:path.join(__dirname,'portal.tsx'),material:path.join(__dirname,'material.ts'),'tour-api':path.join(__dirname,'tour-api.ts')},
    outdir:out,format:'esm',platform:'browser',bundle:true,splitting:true,chunkNames:'chunks/[name]-[hash]',minify:true,
    target:'es2022',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},nodePaths:[path.join(system,'node_modules')],
    plugins:[product],metafile:true,logLevel:'warning',legalComments:'eof'});
  const live=new Set(Object.keys(result.metafile.outputs).map(p=>path.resolve(p)));
  for(const name of fs.readdirSync(path.join(out,'chunks'))){
    const p=path.join(out,'chunks',name);if(!live.has(p))fs.unlinkSync(p);
  }
  const base=path.join(system,'app');
  const tw=await dep('@tailwindcss/node').compile(fs.readFileSync(path.join(base,'globals.css'),'utf8'),{base,onDependency:()=>{}});
  const inputs=Object.keys(result.metafile.inputs).filter(p=>/\.[tj]sx?$/.test(p)&&!p.includes('node_modules'));
  const tokens=inputs.flatMap(f=>fs.readFileSync(path.resolve(f),'utf8').match(/[^\s"'\x60<>={}();,]+/g)||[]);
  const css=tw.build([...new Set(tokens)]);
  fs.writeFileSync(path.join(out,'base.css'),esbuild.transformSync(css,{loader:'css',minify:true}).code);
  fs.copyFileSync(path.join(__dirname,'embed.css'),path.join(out,'embed.css'));
}
build().catch(error=>{console.error(error);process.exitCode=1;});
