import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {simulatorView,financeTabs,financeContext} from '../public/simulator.js';
import {defaults} from '../public/finance.js';
import {financialDashboard} from '../public/charts.js';
const p={brief:{name:'Example'},finance:{...defaults,currency:'EUR'},financeOrigin:'ai',seed:{},sections:{}};
const ui=fr=>({t:(en,ff)=>fr?ff:en,esc:v=>String(v??''),button:(l,a)=>`<button data-action="${a}">${l}</button>`,head:(a,b,c)=>a+b+c,picker:()=>'',advisorPanel:()=>'<textarea id="advisorQuestion"></textarea>',fmt:v=>String(v??'—'),metric:(l,v)=>`<div>${l}: ${v}</div>`});
test('financial workspace exposes exactly one active view, preserves all controls and supports both languages',()=>{
 for(const fr of [false,true])for(const [id] of financeTabs){const html=simulatorView(p,ui(fr),'base',id);assert.equal((html.match(/aria-current="page"/g)||[]).length,1);assert.equal((html.match(/id="scenario"/g)||[]).length,1);assert.equal((html.match(/aria-labelledby="finance-tab-\w+" hidden/g)||[]).length,3);assert.match(html,new RegExp(`id="finance-tab-${id}"[^>]*aria-current="page"`));assert.match(html,/data-fin="streams.0.price"/);assert.match(html,/data-fin="startup.equipment"/);assert.match(html,/data-fin="scenarios.optimistic.volume"/);assert.match(html,/id="advisorQuestion"/);assert.match(html,/sim-legacy/);}
 assert.match(financeContext(p,ui(false)),/AI estimates/);assert.match(financeContext({...p,financeOrigin:'manual'},ui(true)),/Saisie utilisateur/);
 const r=financialDashboard(p,'base',ui(false));assert.match(r.metrics,/finance-kpi-strip/);assert.ok(r.results.indexOf('Five-year annual forecast')<r.results.indexOf('Key financial indicators'));assert.match(r.results,/<details><summary>Monthly forecast/);
});
test('public interface has no decorative right-arrow characters',()=>{const base=new URL('../public/',import.meta.url);for(const n of readdirSync(base).filter(n=>/\.(js|html|css)$/.test(n))){assert.doesNotMatch(readFileSync(new URL(n,base),'utf8'),/\u2192|&rarr;|&#8594;/,n);}});
