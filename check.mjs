// Recompute the headline from the same public capture, without network access.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const raw = await readFile(new URL('./snapshot.js', import.meta.url),'utf8');
const data = JSON.parse(raw.trim().replace(/^window\.snapshot=/,'').replace(/;$/,''));
const {at, prices, pools} = data;
assert(prices.length > 1 && pools.length > 0);
assert.equal(new Set(pools.map(p=>p.id)).size, pools.length);
assert(prices.every(([ts,price],i) => Number.isFinite(ts) && price > 0 && (!i || ts > prices[i-1][0])));
assert(pools.every(p=>[p.value,p.vol,p.depth].every(Number.isFinite) && p.value>0 && p.vol>=0 && p.depth>=0));
const near = pools.filter(p=>p.value>=0.99 && p.value<=1.01);
const active = pools.filter(p=>p.vol>0).map(p=>p.value).sort((a,b)=>a-b);
const middle = active.length / 2;
const median = active.length ? (active[Math.floor(middle)] + active[Math.ceil(middle)-1]) / 2 : null;
const metrics = {samples: prices.length, pools:pools.length, near:near.length, withVolumeNear:near.filter(p=>p.vol>0).length, withVolume:active.length, median};
if(at==='2026-12-12T15:20:46.452Z')assert.deepEqual(metrics,{samples:288,pools:18,near:4,withVolumeNear:0,withVolume:5,median:0.7395608481});
console.log(at,metrics);
