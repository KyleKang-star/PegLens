// Node 22+. Pull a dated snapshot. No user accounts or wallets.
import {writeFile,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const mint='5YMkXAYccHSGnHn9nob9xEvv6Pvka9DZWH7nTbotTu9E';
const key=process.env.COINGECKO_PRO_API_KEY;
const api=key?'https://pro-api.coingecko.com/api/v3':'https://api.coingecko.com/api/v3';
async function read(url) {
  const res=await fetch(url,{signal:AbortSignal.timeout(18000),redirect:'error',
    headers:key && url.startsWith(api+'/')?{'x-cg-pro-api-key':key}:{}});
  if(!res.ok)throw Error('Data request returned '+res.status+'. Existing snapshot retained.');
  return res.json();
}
const {prices}=await read(api+'/coins/hylo-usd/market_chart?vs_currency=usd&days=1');
if(!Array.isArray(prices)||prices.length<2||!prices.every(([t,v],i)=>Number.isFinite(t)&&Number.isFinite(v)&&v>0&&(!i||t>prices[i-1][0])))throw Error('Invalid chart');
const origin=key?api+'/onchain':'https://api.geckoterminal.com/api/v2';
const {data}=await read(origin+'/networks/solana/tokens/'+mint+'/pools');
const pools=[];
for(const {attributes:a,relationships:r} of data){
  const side=['base_token','quote_token'].find(k=>r[k]?.data?.id==='solana_'+mint);
  if(!side||!(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/).test(a.address)||pools.some(p=>p.id===a.address))continue;
  const value=Number(a[side+'_price_usd']),vol=Number(a.volume_usd?.h1),depth=Number(a.reserve_in_usd);
  if(!(value>0&&vol>=0&&depth>=0)||a.volume_usd?.h1==null||a.reserve_in_usd==null||![value,vol,depth].every(Number.isFinite))continue;
  pools.push({name:a.name,dex:r.dex.data.id,id:a.address,value,vol,depth});
}
if(!pools.length)throw Error('No matching mint in returned pools');
const snapshot={mint,at:new Date().toISOString(),source:key?'Coingecko Onchain':'GeckoTerminal',prices,pools};
await writeFile('snapshot.tmp','window.snapshot='+JSON.stringify(snapshot)+';\n');
await rename('snapshot.tmp','snapshot.js');
console.log(snapshot.at,prices.length,'samples, latest',prices.at(-1),pools.length,'pools');
