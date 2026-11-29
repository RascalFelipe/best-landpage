import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const markup = fs.readFileSync(new URL('../src/pages/economia.html', import.meta.url), 'utf8');
const script = fs.readFileSync(new URL('../assets/savings.js', import.meta.url), 'utf8');
const nodes = new Map();
function node(key) {
  if (!nodes.has(key)) nodes.set(key, {textContent: '', dataset: {}, events: {}, attributes: {}, style: {setProperty() {}},
    addEventListener(type, handler) { this.events[type] = handler; },
    setAttribute(name, value) { this.attributes[name] = value; },
    closest() { return node(key + ':parent'); },
  });
  return nodes.get(key);
}
const values = [...markup.matchAll(/data-savings="([^"]+)"/g)].map(([,key]) => Object.assign(node(key), {dataset: {savings: key}}));
const inputs = [...markup.matchAll(/<input data-cost-input="([^"]+)"([^>]+)>/g)].map(([,key,attrs]) => Object.assign(node('input:'+key), {dataset: {costInput: key}, valueAsNumber: attrs.includes('value=') ? Number(attrs.match(/value="([^"]+)"/)[1]) : NaN}));
const tools = [...markup.matchAll(/<input type="checkbox" data-cost-tool="([^"]+)" data-monthly="([^"]+)" data-annual="([^"]+)" checked>/g)].map(([,key,monthly,annual]) => Object.assign(node('tool:'+key), {dataset: {costTool:key, monthly, annual}, checked: true}));
assert.equal(tools.length, 3);
const months = Array.from({length:6}, () => ({hidden:false}));
const slider = Object.assign(node('input[type=range]'), {valueAsNumber:6, min:1, max:6});
node('[data-cost-billing]').value = 'monthly';
const section = {querySelector: node, querySelectorAll(selector) {
  return {'[data-savings]':values, '[data-cost-input]':inputs, '[data-cost-tool]':tools, '.retention-calendar > span':months}[selector] || [];
}};
const windowEvents = {};
const window = {matchMedia: () => ({matches: true, addEventListener() {}}), addEventListener(type, cb) {windowEvents[type] = cb;}};
vm.runInNewContext(script, {document:{getElementById:()=>section},window,Intl});
const readMoney = key => Number(node(key).textContent.replace(/[^\d,−-]/g,'').replace(',','.').replace('−','-'));
const changeMonths = value => {slider.valueAsNumber=value;slider.events.input();};
const changeInput = (key,value) => {node('input:'+key).valueAsNumber=value;node('input:'+key).events.input();};
assert.equal(readMoney('money'),612);
assert.equal(readMoney('manualCost'),2112);
assert.equal(node('hours').textContent,'−100');
assert.equal(node('manualTime').textContent,'120 h');
assert.equal(node('bestTime').textContent,'20 h');
assert.equal(node('.savings-cash').dataset.savingState,'positive');
changeMonths(1);
assert.equal(readMoney('money'),102);
assert.equal(readMoney('bestCost'),250);
assert.equal(node('hours').textContent,'−17');
assert.equal(node('manualTime').textContent,'20 h');
assert.equal(node('bestTime').textContent,'3 h 20 min');
assert.match(slider.attributes['aria-valuetext'],/16 h 40 min/);
assert.equal(months.filter(m=>!m.hidden).length,1);
changeMonths(6);
node('[data-cost-billing]').value='annual';node('[data-cost-billing]').events.change();
assert.equal(readMoney('money'),-48); // US$44 × 5.50 = R$242/month; no false savings.
assert.equal(node('.savings-cash').dataset.savingState,'negative');
assert.match(node('[data-cost-comparison]').textContent,/custo adicional/);
for(const tool of tools) {tool.checked=false;tool.events.change();}
assert.equal(readMoney('money'),-1500);
changeInput('sponte',500);changeInput('canvas',300);changeInput('fees',20);changeInput('setup',900);
assert.equal(readMoney('money'),4320);
assert.equal(readMoney('manualCost'),5820);
changeMonths(1);
assert.equal(readMoney('money'),1470); // Setup only once, not a monthly fee.
changeInput('canvas',NaN);changeInput('fees',0);changeInput('setup',0);changeInput('sponte',250);
assert.equal(readMoney('money'),0);
assert.equal(node('.savings-cash').dataset.savingState,'neutral');
changeInput('sponte',-20);assert.equal(readMoney('manualCost'),0);
changeInput('exchange',NaN);assert.ok(!node('money').textContent.includes('NaN'));
windowEvents.pageshow();assert.equal(readMoney('bestCost'),250);
assert.match(slider.attributes['aria-valuetext'],/custo adicional/);
console.log('PASS: savings at 1/6 months, monthly/annual billing, free tools, quotes, fees, one-time setup, zero/negative savings, invalid inputs, page restore, accessible labels.');
