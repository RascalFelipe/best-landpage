import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const markup = fs.readFileSync(new URL('../src/pages/economia.html', import.meta.url), 'utf8');
assert.match(markup, /max="12" value="12"/);
assert.deepEqual([...markup.matchAll(/<span>Mês (\d+)<b>/g)].map(m=>Number(m[1])),Array.from({length:12},(_,i)=>i+1));
const script = fs.readFileSync(new URL('../assets/savings.js', import.meta.url), 'utf8');
assert.doesNotMatch(markup, /R\$\s*250|data-savings="(?:manualCost|bestCost)"|US\$64|Cenário ilustrativo/);
assert.match(markup, /Economia estimada de cerca de 83% do tempo/);
assert.doesNotMatch(markup, /savings-calculator|data-cost-input|data-cost-tool|A conta aberta/i);
assert.doesNotMatch(script, /data-cost-input|data-cost-tool|data-cost-billing|data-monthly-tools/);
const node = () => ({textContent:'',dataset:{},events:{},attributes:{},style:{setProperty(){}},
  addEventListener(type,handler){this.events[type]=handler;},setAttribute(name,value){this.attributes[name]=value;}});
const values = Object.fromEntries([...markup.matchAll(/data-savings="([^"]+)"/g)].map(([,key])=>[key,Object.assign(node(),{dataset:{savings:key}})]));
const slider = Object.assign(node(),{valueAsNumber:12,min:1,max:12});
const nodes = {'input[type=range]':slider,'[data-savings-period]':node(),'.savings-cash':node(),'[data-cost-comparison]':node(),'[data-retention-period]':node()};
const months = Array.from({length:12},()=>({hidden:false}));
const section = {
  querySelector(selector){assert.ok(nodes[selector], 'Unexpected dependency on '+selector);return nodes[selector];},
  querySelectorAll(selector){return {'[data-savings]':Object.values(values),'.retention-calendar > span':months}[selector]||[];}
};
const events = {}, reduced = {matches:true,addEventListener(){}};
const window = {matchMedia:()=>reduced,addEventListener(type,cb){events[type]=cb;}};
vm.runInNewContext(script,{document:{getElementById:()=>section},window,Intl});
const money = key => Number(values[key].textContent.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-'));
for(const [month,roundedHours] of [[1,17],[2,33],[3,50],[4,67],[5,83],[6,100],[7,117],[8,133],[9,150],[10,167],[11,183],[12,200]]) {
  slider.valueAsNumber=month;slider.events.input();
  assert.equal(money('money'),month*102);
  assert.equal(money('lostRevenue'),-month*350);
  assert.equal(values.hours.textContent,'−'+roundedHours);
  assert.equal(months.filter(m=>!m.hidden).length,month);
  assert.equal(nodes['.savings-cash'].dataset.savingState,'positive');
}
assert.equal(values.manualTime.textContent,'240 h');
assert.equal(values.bestTime.textContent,'40 h');
slider.valueAsNumber=1;events.pageshow();
assert.equal(values.manualTime.textContent,'20 h');
assert.equal(values.bestTime.textContent,'3 h 20 min');
assert.match(slider.attributes['aria-valuetext'],/16 h 40 min/);
assert.equal(money('money'),102);
// Exercise the animated slider path without depending on removed form controls.
reduced.matches=false;
window.gsap={to(target,opts){assert.equal(opts.overwrite,true);target.months=opts.months;opts.onUpdate();},killTweensOf(){}};
slider.valueAsNumber=12;slider.events.input();
assert.equal(money('money'),1224);
assert.equal(values.hours.textContent,'−200');
console.log('PASS: panel removed; slider works for all twelve periods, time and money totals, page restore, accessible labels and animated updates.');
