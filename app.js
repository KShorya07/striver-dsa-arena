const DATA_URL='https://raw.githubusercontent.com/geckguy/striver-a2z-sheet/main/site/data.json';
const STORE='striver-arena-progress-v1', START='2026-12-10';
let items=[], progress=JSON.parse(localStorage.getItem(STORE)||'{}'), showBeginner=false;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function val(o,keys){for(const k of keys)if(o&&o[k]!=null)return o[k];return ''}
function flatten(data){
 let out=[];
 function walk(x,mod=''){
  if(Array.isArray(x)){x.forEach(v=>walk(v,mod));return}
  if(!x||typeof x!=='object')return;
  const title=val(x,['title','name','problem','problemName','question']);
  const url=val(x,['url','link','solveUrl','problemUrl','practiceUrl']);
  const looksProblem=!!title && (url || val(x,['leetcode','leetcodeUrl','gfg','gfgUrl','tuf','takeuforward']));
  if(looksProblem){out.push({id:String(val(x,['id','problemId','slug'])||out.length+1),title:String(title),module:String(val(x,['module','stepTitle','topic','category'])||mod||'A2Z'),difficulty:String(val(x,['difficulty','level','tier'])||''),lc:String(val(x,['leetcodeUrl','leetcode','lc'])||''),gfg:String(val(x,['gfgUrl','gfg','geeksforgeeks'])||''),tuf:String(val(x,['takeuforwardUrl','tuf','url','link','solveUrl','problemUrl'])||''),video:String(val(x,['videoUrl','youtubeUrl','video'])||'')});return}
  const nextMod=String(val(x,['moduleTitle','stepTitle','title','name'])||mod);
  for(const [k,v] of Object.entries(x)) if(typeof v==='object'&&v)walk(v,nextMod);
 }
 walk(data);
 const seen=new Set();return out.filter(p=>{let k=p.id+'|'+p.title;if(seen.has(k))return false;seen.add(k);return true});
}
function save(){localStorage.setItem(STORE,JSON.stringify(progress));$('persistLabel').textContent='Saved on this browser · '+new Date().toLocaleTimeString()}
function record(p){return progress[p.id]||{}}
function isSolved(p){return !!record(p).solved}
function activeItems(){return showBeginner?items:items.filter(p=>!/beginner|learn the basics/i.test(p.module))}
function dayNum(){let a=new Date(START+'T00:00:00'),b=new Date();b.setHours(0,0,0,0);return Math.max(0,Math.floor((b-a)/86400000))}
function todayItems(){let a=activeItems(),d=dayNum();return a.slice(d*5,d*5+5)}
function streak(){
 let days={};items.forEach(p=>{if(isSolved(p)){let dt=record(p).date||'';if(dt)days[dt]=true}});
 let cur=new Date();cur.setHours(0,0,0,0);let n=0;
 while(days[cur.toISOString().slice(0,10)]){n++;cur.setDate(cur.getDate()-1)}
 return n;
}
function href(url){return /^https?:\/\//i.test(url||'')?url:''}
function links(p){let arr=[['LC',p.lc],['GFG',p.gfg],['TUF',p.tuf],['Video',p.video]].filter(x=>href(x[1]));return arr.map(x=>`<a target="_blank" rel="noopener" href="${esc(x[1])}">${x[0]}</a>`).join(' ')}
function toggle(id,key,val){progress[id]={...progress[id],[key]:val};if(key==='solved'&&val)progress[id].date=new Date().toISOString().slice(0,10);save();render()}
function render(){
 let a=activeItems(),done=a.filter(isSolved).length,pct=a.length?Math.round(done/a.length*100):0;
 $('total').textContent=a.length;$('solved').textContent=done;$('remaining').textContent=a.length-done;$('streak').textContent=streak()+' days';$('percent').textContent=pct+'%';$('progressBar').style.width=pct+'%';
 let topics=[...new Set(a.map(p=>p.module))],old=$('topic').value;$('topic').innerHTML='<option value="">All topics</option>'+topics.map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('');$('topic').value=old;
 let todays=todayItems(),td=todays.filter(isSolved).length;
 $('todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});$('todayCount').textContent=td+' / '+todays.length+' completed';
 $('todayList').innerHTML=todays.map((p,i)=>`<label class="today-row"><input type="checkbox" ${isSolved(p)?'checked':''} onchange="toggle('${esc(p.id)}','solved',this.checked)"><span><b>${esc(p.title)}</b><small>${esc(p.module)}</small></span>${links(p)}</label>`).join('')||'<p>Roadmap complete 🎉</p>';
 let q=$('search').value.toLowerCase(),topic=$('topic').value,status=$('status').value;
 let rows=a.map((p,i)=>({...p,order:i+1})).filter(p=>(!q||(p.title+' '+p.module).toLowerCase().includes(q))&&(!topic||p.module===topic)&&(status==='all'||status==='solved'&&isSolved(p)||status==='todo'&&!isSolved(p)||status==='starred'&&record(p).starred||status==='revision'&&record(p).revision));
 $('loadedCount').textContent=rows.length+' shown / '+a.length+' loaded';
 $('problemRows').innerHTML=rows.map(p=>`<tr class="${isSolved(p)?'is-solved':''}"><td>${p.order}</td><td><b>${esc(p.title)}</b></td><td>${esc(p.module)}</td><td>${esc(p.difficulty||'—')}</td><td class="links">${links(p)}</td><td><input aria-label="Mark solved" type="checkbox" ${isSolved(p)?'checked':''} onchange="toggle('${esc(p.id)}','solved',this.checked)"></td><td><button class="star ${record(p).starred?'on':''}" onclick="toggle('${esc(p.id)}','starred',${!record(p).starred})">★</button></td></tr>`).join('')||'<tr><td colspan="7">No matching problems.</td></tr>';
}
async function load(){
 try{let r=await fetch(DATA_URL);if(!r.ok)throw Error('Could not fetch public dataset');let d=await r.json();items=flatten(d);if(!items.length)throw Error('Unexpected dataset structure');$('loadedCount').textContent=items.length+' loaded';render()}
 catch(e){$('problemRows').innerHTML=`<tr><td colspan="7">Could not load the public question bank. Check your internet connection. ${esc(e.message)}</td></tr>`;$('loadedCount').textContent='Dataset unavailable'}
}
['search','topic','status'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));
$('showBeginner').onchange=e=>{showBeginner=e.target.checked;render()};
$('export').onclick=()=>{let b=new Blob([JSON.stringify({version:1,progress},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='striver-arena-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importFile').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());progress=d.progress||d;save();render()}catch(err){alert('This backup file could not be read.')}};
window.toggle=toggle;load();
