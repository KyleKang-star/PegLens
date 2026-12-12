'use strict';
const $=id=>document.getElementById(id);
const {prices,pools,at,mint,source}=window.snapshot;
let zh=false, filter=0, position=prices.length-1;
const t=(en,cn)=>zh?cn:en;
const stamp=ms=>new Date(ms).toISOString().slice(5,16).replace('T',' ')+' UTC';
const price=v=>'$'+v.toFixed(4);
const cash=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});
const active=p=>p.vol>0;
const near=p=>p.value>=.99&&p.value<=1.01;
const sorted=pools.slice().sort((a,b)=>b.depth-a.depth);
const live=sorted.filter(active);
const close=sorted.filter(near);
const end=prices.at(-1)[1];
const mid=live.map(p=>p.value).sort((a,b)=>a-b);
const median=mid.length?(mid[Math.floor(mid.length/2)]+mid[Math.floor((mid.length-1)/2)])/2:null;
function set(id,value){$(id).textContent=value}
function draw(){
 const svg=$('plot'), w=svg.clientWidth,h=svg.clientHeight;
 const v=prices.map(p=>p[1]), lo=Math.min(...v,0.99),hi=Math.max(...v,1.01);
 const x=time=>5+(time-prices[0][0])/(prices.at(-1)[0]-prices[0][0])*(w-10);
 const y=value=>12+(hi-value)/(hi-lo)*(h-26);
 const path=prices.map(([a,b],i)=>(i?'L':'M')+x(a)+' '+y(b)).join(' ');
 const [time,value]=prices[position],cx=x(time),cy=y(value);
 svg.innerHTML=`<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#eb8a5c" stop-opacity=".34"/><stop offset="1" stop-color="#eb8a5c" stop-opacity="0"/></linearGradient></defs>
 <rect y="${y(1.01)}" width="100%" height="${y(.99)-y(1.01)}" fill="#d8efdc"/>
 <path d="M0 ${y(1)} H${w}" stroke="#639c73" stroke-dasharray="5 4"/>
 <path d="${path} L${w-5} ${h} L5 ${h} Z" fill="url(#fill)"/>
 <path d="${path}" stroke="#cd5028" stroke-width="2.3" fill="none"/>
 <path d="M${cx} 8 V${h}" stroke="#194938" stroke-dasharray="3 3"/>
 <circle cx="${cx}" cy="${cy}" r="4" fill="#143c32"/>`;
 set('readout',stamp(time)+' · '+price(value));
}
$('plot').onpointermove=e=>{
 const box=e.currentTarget.getBoundingClientRect();
 const time=prices[0][0]+(e.clientX-box.left-5)/(box.width-10)*(prices.at(-1)[0]-prices[0][0]);
 position=prices.reduce((k,p,i)=>Math.abs(p[0]-time)<Math.abs(prices[k][0]-time)?i:k,0);draw();
};
$('plot').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){position=Math.max(0,Math.min(prices.length-1,position+(e.key==='ArrowLeft'?-1:1)));draw()}
};
window.addEventListener('resize',draw);
function table(){
 const subset=[live,close,sorted][filter],n=subset.filter(active).length;
 $('filters').replaceChildren();
 [t('Traded','有成交'),t('Within 1%','锚点附近'),t('All pools','全部池子')].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label+' · '+[live,close,sorted][i].length;b.className=filter===i?'on':'';b.setAttribute('aria-pressed',String(i===filter));b.onclick=()=>{filter=i;table()};$('filters').append(b)});
 set('note',filter===0?t('Only pools with positive reported USD volume in the last hour. A small trade still counts.','只显示过去一小时报告美元成交额大于零的池子。微小成交也会计入。'):t(n+' of '+subset.length+' displayed pools reported trades in the last hour. A displayed price alone does not show that a trade would fill at that price.','所示 '+subset.length+' 个池子中有 '+n+' 个在过去一小时报告了正成交额。显示的报价不保证能成交。'));
 $('columns').innerHTML='<tr>'+[t('Pool','交易池'),t('DEX','平台'),'hyUSD',t('1h volume','一小时成交额'),t('Pool reserves','池子储备')].map(c=>'<th>'+c+'</th>').join('')+'</tr>';
 $('rows').replaceChildren();
 for(const p of subset){
 const r=$('rows').insertRow(),a=document.createElement('a');a.href='https://www.geckoterminal.com/solana/pools/'+p.id;a.target='_blank';a.rel='noopener';a.textContent=p.name;
 const td=r.insertCell();td.append(a);const s=document.createElement('span');s.textContent=p.id.slice(0,5)+'…';td.append(s);
 for(const v of [p.dex,price(p.value),cash(p.vol),cash(p.depth)])r.insertCell().textContent=v;
 }
}
function render(){
 document.documentElement.lang=zh?'zh-CN':'en';
 set('lang',t('中文','English'));set('download',t('Save brief','保存简报'));
 set('time',t('Historical snapshot  ','历史快照  ')+at.slice(0,16).replace('T',' ')+' UTC');
 set('title',t('Is hyUSD trading near $1?','hyUSD 真的在 1 美元附近成交吗？'));
 set('watch',t('Watch demo','观看演示'));set('code',t('Source ZIP','下载源码'));set('dismiss',t('Close','关闭'));set('savefilm',t('Download video','下载视频'));
 set('source',source==='GeckoTerminal'?'On-chain data provided by GeckoTerminal':'Coingecko Onchain');
 if(source!=='GeckoTerminal')$('source').href='https://www.coingecko.com/en/api';
 $('mint').href='https://explorer.solana.com/address/'+mint;set('mint',t('Mint','代币地址')+' '+mint.slice(0,6)+'…'+mint.slice(-5)+'');
 set('price',price(end));set('chartTitle',t('24h price · USD','24 小时价格 · 美元'));
 $('plot').setAttribute('aria-label',t('hyUSD price over 24 hours. Use arrow keys for samples.','用左右箭头查看 24 小时价格样本'));
 set('delta',((end-1)*100).toFixed(2)+'% '+t('vs $1','相对 $1'));
 set('low',t('Low ','最低 ')+price(Math.min(...prices.map(p=>p[1]))));
 set('hint',t('Green band $0.99–$1.01','绿色区间 $0.99–$1.01'));
 set('key',t('Near $1  /  Last hour','锚点附近  /  过去一小时'));
 const count=close.filter(active).length;
 set('count',close.length?count+' / '+close.length:t('No pools','无池子'));
 $('segments').replaceChildren(...close.map(p=>{const i=document.createElement('i');if(active(p))i.className='lit';return i}));
 set('insight',t('Of '+close.length+' pools quoting within 1% of $1, '+count+' reported positive dollar volume in the last hour.','有 '+close.length+' 个池子报价在 1 美元上下 1% 以内，其中 '+count+' 个在过去一小时报告了正成交额。'));
 set('med',median?t('The median quote across '+live.length+' pools with trades was ','全部 '+live.length+' 个有成交的池子报价中位数为 ')+price(median):t('No active quotes','没有活跃报价'));
 set('heading',t('Check the pools','交易池明细'));
 set('method',t('Dated snapshot. The chart uses Coingecko’s aggregate hyUSD series. The table checks the Solana mint against both sides of the top pools returned, sorted by reported USD reserves. Each eligible pool has one vote in the median. A pool’s hourly volume does not reveal its last execution price. Thin trading, stale quotes and overlapping liquidity can distort this sample.','本页展示历史快照。折线来自 Coingecko 的 hyUSD 综合价格，表格按 Solana 代币地址匹配交易对两侧，按池子美元储备排序。有成交池的报价中位数按每池一票计算。一小时成交额不能说明最后一笔的成交价。样本仅覆盖返回的部分池子，可能受交易稀少、旧报价或流动性重叠影响。'));
 table();draw();
}
$('lang').onclick=()=>{zh=!zh;render()};
$('download').onclick=()=>{
 const body=['PegLens · Solana hyUSD',at,mint,stamp(prices.at(-1)[0])+' · '+price(end),$('insight').textContent,$('med').textContent,$('method').textContent,'Powered by Coingecko API https://www.coingecko.com/en/api + '+source+' https://www.geckoterminal.com/','Pool ID | hyUSD ($) | 1h USD | USD reserves',...sorted.map(p=>[p.id,p.value,p.vol,p.depth].join(' | '))].join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));a.download='PegLens-'+at.slice(0,10)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
if(document.querySelector('meta[name="release"]')){
 $('release').hidden=false;
 const film=document.querySelector('video');
 $('watch').onclick=()=>{if(!film.src)film.src='PegLens-demo.mp4';$('player').showModal();film.play().catch(()=>{})};
 $('dismiss').onclick=()=>$('player').close();
 $('player').onclose=()=>film.pause();
}
render();
