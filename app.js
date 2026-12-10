const DATA_URL='data/striver-a2z-474.json';
const STORE='striver-arena-progress-v2', START='2026-12-10';
const PROFILE_STORE='striver-arena-profiles-v1';
function readStore(key,fallback){
 try{
  const raw=localStorage.getItem(key);
  return raw===null?fallback:JSON.parse(raw);
 }catch(error){
  console.warn('Striver DSA Arena: could not read local storage key',key,error);
  return fallback;
 }
}
let profiles=readStore(PROFILE_STORE,{leetcode:'',gfg:''});
if(!profiles||typeof profiles!=='object'||Array.isArray(profiles))profiles={leetcode:'',gfg:''};
let items=[], extraItems=readStore('striver-arena-extra-v1',[]), progress=readStore(STORE,{}), supabaseClient=null, session=null;
if(!Array.isArray(extraItems))extraItems=[];
if(!progress||typeof progress!=='object'||Array.isArray(progress))progress={};
const $=id=>document.getElementById(id);

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const record=p=>progress[p.id]||{};
const isSolved=p=>!!record(p).solved;
const validUrl=u=>/^https?:\/\//i.test(u||'');
function save(){localStorage.setItem(STORE,JSON.stringify(progress));localStorage.setItem('striver-arena-extra-v1',JSON.stringify(extraItems));$('persistLabel').textContent=session?'Cloud sync on':'Saved on this browser';if(session)cloudSave();}
let saveTimer=null;
function cloudSave(){clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{if(!session||!supabaseClient)return;const {error}=await supabaseClient.from('user_progress').upsert({user_id:session.user.id,progress:progress,updated_at:new Date().toISOString()});if(error)$('persistLabel').textContent='Cloud save unavailable';else $('persistLabel').textContent='Cloud sync on'},500)}
function links(p){const a=[];if(validUrl(p.leetcode))a.push(['LC',p.leetcode]);if(validUrl(p.gfg))a.push(['GFG',p.gfg]);if(validUrl(p.tuf))a.push(['TUF',p.tuf]);if(validUrl(p.video))a.push(['Video',p.video]);return a.map(x=>'<a target="_blank" rel="noopener" href="'+esc(x[1])+'">'+x[0]+'</a>').join(' ')||'<span class="muted">—</span>'}
function toggle(id,key,value){progress[id]={...progress[id],[key]:value};if(key==='solved'&&value)progress[id].date=localDate();save();render()}
function dayNum(){const a=new Date(START+'T00:00:00'),b=new Date();b.setHours(0,0,0,0);return Math.max(0,Math.floor((b-a)/86400000))}
function todayItems(){return items.slice(dayNum()*5,dayNum()*5+5)}
function streak(){const days={};Object.values(progress).forEach(v=>{if(v.solved&&v.date)days[v.date]=true});let cur=new Date();cur.setHours(0,0,0,0);let n=0;while(days[localDateFrom(cur)]){n++;cur.setDate(cur.getDate()-1)}return n}
function localDateFrom(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}

function activityCounts(){
 const counts={};
 Object.values(progress).forEach(v=>{if(v?.solved&&/^\\d{4}-\\d{2}-\\d{2}$/.test(v.date||''))counts[v.date]=(counts[v.date]||0)+1});
 return counts;
}
function renderActivity(){
 const counts=activityCounts(),today=new Date();today.setHours(0,0,0,0);
 const start=new Date(today);start.setDate(start.getDate()-363);start.setDate(start.getDate()-start.getDay());
 const end=new Date(today);const dates=[];for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1))dates.push(new Date(d));
 const max=Math.max(1,...Object.values(counts)),monthLabels=[];let lastMonth='';
 const cells=dates.map(d=>{const key=localDateFrom(d),n=counts[key]||0,level=n===0?0:Math.min(4,Math.ceil(n/Math.max(1,max)*4));const month=d.toLocaleString('en',{month:'short'});if(month!==lastMonth&&d.getDay()===0){monthLabels.push({index:Math.floor((d-start)/86400000/7),month});lastMonth=month}return '<button type="button" class="heat-cell level-'+level+'" data-activity-date="'+key+'" title="'+key+': '+n+' solved" aria-label="'+key+': '+n+' solved"></button>'}).join('');
 $('activityHeatmap').innerHTML=cells;
 $('heatmapMonths').innerHTML=monthLabels.map(x=>'<span style="grid-column:'+(x.index+1)+'">'+x.month+'</span>').join('');
 const active=Object.keys(counts).filter(k=>counts[k]>0&&new Date(k+'T00:00:00')>=start).length;
 $('activeDays').textContent=active+' active days';$('heatmapRange').textContent=start.toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'})+' – '+localDate();
 $('activityTotal').textContent=Object.values(counts).reduce((a,b)=>a+b,0);
 const last14=[];for(let i=13;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const key=localDateFrom(d);last14.push({key,n:counts[key]||0,label:d.toLocaleDateString('en',{weekday:'short'})})}
 $('last14Total').textContent=last14.reduce((a,x)=>a+x.n,0);
 $('dailyChart').innerHTML=last14.map(x=>'<div class="daily-bar-wrap" title="'+x.key+': '+x.n+' solved"><span class="daily-bar-value">'+(x.n||'')+'</span><i class="daily-bar" style="height:'+Math.max(3,x.n/Math.max(1,...last14.map(y=>y.n))*72)+'px"></i><small>'+x.label.slice(0,1)+'</small></div>').join('');
 const week=new Date(today);week.setDate(week.getDate()-6);const weekTotal=Object.entries(counts).filter(([k])=>new Date(k+'T00:00:00')>=week&&new Date(k+'T00:00:00')<=today).reduce((a,[,v])=>a+v,0);
 const best=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
 $('weekSolved').textContent=weekTotal;$('bestDay').textContent=best?best[1]+' · '+new Date(best[0]+'T00:00:00').toLocaleDateString('en',{month:'short',day:'numeric'}):'—';
 $('activityStreak').textContent=streak()+' days';$('revisionCount').textContent=Object.values(progress).filter(v=>v.revision).length;
}

function showActivityDay(date){
 const rows=[...items,...extraItems].filter(p=>record(p).solved&&record(p).date===date);
 const formatted=new Date(date+'T00:00:00').toLocaleDateString('en',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 $('activityDayTitle').textContent=formatted;
 $('activityDaySummary').innerHTML='<strong>'+rows.length+'</strong><span> '+(rows.length===1?'question':'questions')+' solved</span>';
 $('activityDayList').innerHTML=rows.length?rows.map(p=>{
  const pid=esc(p.id),title=esc(p.title),platforms=[];
  if(validUrl(p.leetcode))platforms.push('<a href="'+esc(p.leetcode)+'" target="_blank" rel="noopener">LeetCode ↗</a>');
  if(validUrl(p.gfg))platforms.push('<a href="'+esc(p.gfg)+'" target="_blank" rel="noopener">GFG ↗</a>');
  if(validUrl(p.tuf))platforms.push('<a href="'+esc(p.tuf)+'" target="_blank" rel="noopener">TUF ↗</a>');
  if(validUrl(p.video))platforms.push('<a href="'+esc(p.video)+'" target="_blank" rel="noopener">Video ↗</a>');
  return '<article class="activity-question"><div class="activity-question-main"><span class="activity-question-id">#'+pid+'</span><strong>'+title+'</strong><small>'+esc(p.module||'')+' · '+esc(p.difficulty||'Unrated')+'</small></div><div class="activity-question-links">'+(platforms.join(' ')||'<span class="muted">No question link available</span>')+'</div></article>';
 }).join(''):'<p class="activity-empty">No solved questions were recorded for this date.</p>';
 openDialog('activityDayDialog');
}

function render(){
 const allItems=[...items,...extraItems];const done=allItems.filter(isSolved).length,pct=allItems.length?Math.round(done/allItems.length*100):0;
 $('total').textContent=allItems.length;$('solved').textContent=done;$('streak').textContent=streak()+' days';$('percent').textContent=pct+'%';$('progressBar').style.width=pct+'%';$('dailyCount').textContent=Math.min(5,Object.values(progress).filter(v=>v.solved&&v.date===localDate()).length)+' / 5';renderActivity();
 const topics=[...new Set([...items,...extraItems].map(p=>p.module))],old=$('topic').value;$('topic').innerHTML='<option value="">All topics</option>'+topics.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');$('topic').value=old;
 const q=$('search').value.toLowerCase(),topic=$('topic').value,status=$('status').value,difficulty=$('difficulty').value,hideSolved=$('hideSolved').checked;
 const rows=[...items,...extraItems].map((p,i)=>({...p,order:i+1})).filter(p=>(!q||(p.title+' '+p.module).toLowerCase().includes(q))&&(!topic||p.module===topic)&&(!difficulty||String(p.difficulty||'').toLowerCase()===difficulty)&&(!hideSolved||!isSolved(p))&&(status==='all'||status==='solved'&&isSolved(p)||status==='todo'&&!isSolved(p)||status==='starred'&&record(p).starred||status==='revision'&&record(p).revision));
 $('loadedCount').textContent=rows.length+' problems';
 $('problemRows').innerHTML=rows.map(p=>'<tr class="'+(isSolved(p)?'is-solved':'')+'"><td class="row-number">'+p.order+'</td><td><b>'+esc(p.title)+'</b></td><td><span class="topic-label">'+esc(p.module)+'</span></td><td><span class="difficulty difficulty-'+esc(String(p.difficulty||'').toLowerCase())+'">'+esc(p.difficulty||'—')+'</span></td><td class="links">'+links(p)+'</td><td class="col-done"><input aria-label="Mark '+esc(p.title)+' solved" type="checkbox" '+(isSolved(p)?'checked':'')+' onchange="toggle(\''+esc(p.id)+'\',\'solved\',this.checked)"></td><td class="col-star"><button aria-label="'+(record(p).starred?'Remove star':'Star problem')+'" class="star '+(record(p).starred?'on':'')+'" onclick="toggle(\''+esc(p.id)+'\',\'starred\','+(!record(p).starred)+')">★</button></td><td class="col-revision"><button aria-label="Toggle revision" class="revision-btn '+(record(p).revision?'on':'')+'" onclick="toggle(\''+esc(p.id)+'\',\'revision\','+(!record(p).revision)+')">↻</button></td></tr>').join('')||'<tr><td colspan="8" class="empty-state">No problems match these filters.</td></tr>';$('problemRows').setAttribute('aria-busy','false');
}
async function load(){
 const body=$('problemRows');body.setAttribute('aria-busy','true');
 body.innerHTML=Array.from({length:7},()=>'<tr class="skeleton-row"><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td></tr>').join('');
 $('loadedCount').textContent='Loading questions…';
 let lastError;
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(new URL(DATA_URL,document.baseURI).href,{cache:'no-store',headers:{Accept:'application/json'}});
   if(!response.ok)throw Error('Question data request failed ('+response.status+').');
   const data=await response.json();
   if(!data||!Array.isArray(data.items)||!data.items.length)throw Error('Question data is empty or has an invalid format.');
   items=data.items.filter(p=>p&&p.id!=null&&typeof p.title==='string'&&p.title.trim());
   if(!items.length)throw Error('No valid questions were found in the dataset.');
   render();
   return;
  }catch(error){
   lastError=error;
   if(attempt<2)await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)));
  }
 }
 body.setAttribute('aria-busy','false');
 body.innerHTML='<tr><td colspan="8" class="empty-state">Questions could not be loaded. Check your connection and retry. <button class="button button-quiet" id="retryLoad" type="button">Retry loading</button></td></tr>';
 $('retryLoad').onclick=load;
 $('loadedCount').textContent='Question list unavailable';
 console.error('Striver DSA Arena: question loading failed',lastError);
}
function lcSlug(url){try{return new URL(url).pathname.split('/').filter(Boolean)[1]||''}catch{return ''}}
function extractAcceptedRows(payload){
 const out=[];
 const visit=value=>{
  if(!value)return;
  if(Array.isArray(value)){value.forEach(visit);return}
  if(typeof value!=='object')return;
  const title=value.title||value.titleSlug||value.title_slug||value.questionTitle||value.question?.title||value.problem?.title;
  const slug=value.titleSlug||value.title_slug||value.question?.titleSlug||value.problem?.titleSlug;
  if(typeof title==='string'||typeof slug==='string')out.push({title:String(title||slug),slug:String(slug||''),status:String(value.statusDisplay||value.status||'Accepted')});
  for(const [key,child] of Object.entries(value))if(child&&typeof child==='object')visit(child);
 };
 visit(payload);
 const seen=new Set();
 return out.filter(x=>{const key=x.slug||norm(x.title);if(!key||seen.has(key))return false;seen.add(key);return /accepted|^10$|^ac$/i.test(x.status)||!x.status});
}
async function fetchCommunityAccepted(username){
 const endpoint='https://alfa-leetcode-api.onrender.com/'+encodeURIComponent(username)+'/acSubmission?limit=500';
 const r=await fetch(endpoint,{headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('Community history service returned '+r.status);
 const payload=await r.json();
 const rows=extractAcceptedRows(payload);
 if(!rows.length)throw Error('Community history service returned no accepted problem titles');
 return rows;
}
async function fetchPublicRecent(username){
 const year=new Date().getFullYear();
 const query='query userArenaStats($username: String!, $year: Int!) { matchedUser(username: $username) { username submitStats { acSubmissionNum { difficulty count submissions } } userCalendar(year: $year) { activeYears streak totalActiveDays submissionCalendar } } recentAcSubmissionList(username: $username, limit: 20) { title titleSlug timestamp } }';
 const params=new URLSearchParams({query,variables:JSON.stringify({username,year})});
 const r=await fetch('https://proxy.cors.dev/https://leetcode.com/graphql?'+params.toString());
 if(!r.ok)throw Error('LeetCode public profile request failed ('+r.status+')');
 const j=await r.json(),user=j?.data?.matchedUser;
 if(!user)throw Error(j?.errors?.[0]?.message||'No public LeetCode profile found.');
 return {user,list:j?.data?.recentAcSubmissionList||[],year};
}
async function syncLeetCode(){
 const username=$('lcUsername').value.trim().replace(/^@/,'');
 if(!username){$('syncStatus').textContent='Enter your LeetCode username first.';return}
 profiles.leetcode=username;localStorage.setItem(PROFILE_STORE,JSON.stringify(profiles));
 $('syncStatus').textContent='Syncing…';
 try{
  let history=[],historySource='';let historyWarning='';
  try{history=await fetchCommunityAccepted(username);historySource='community paginated history'}
  catch(e){historyWarning=e.message}
  let publicData=null;
  if(!history.length)publicData=await fetchPublicRecent(username);
  const recent=publicData?.list||[];
  const acceptedSlugs=new Set([...history.map(x=>x.slug),...recent.map(x=>x.titleSlug)].filter(Boolean));
  const acceptedTitles=new Set([...history.map(x=>norm(x.title)),...recent.map(x=>norm(x.title))].filter(Boolean));
  let matched=0;
  for(const p of items){
   const slug=lcSlug(p.leetcode),title=norm(p.title);
   if((slug&&acceptedSlugs.has(slug))||acceptedTitles.has(title)){
    if(!isSolved(p)){progress[p.id]={...progress[p.id],solved:true,date:localDate(),source:'leetcode-sync'};matched++}
   }
  }
  save();render();
  if(history.length){
   $('syncStatus').textContent='LeetCode '+username+': community history returned '+history.length+' accepted titles (requested up to 500). '+matched+' new Striver roadmap questions marked solved. Your previous solved marks were preserved. '+(history.length<500?'The service returned fewer than 500; this may be your available history or an API limitation.':'');
  }else{
   const user=publicData.user,counts=user.submitStats?.acSubmissionNum||[];
   const total=counts.find(x=>x.difficulty==='All')?.count,easy=counts.find(x=>x.difficulty==='Easy')?.count,medium=counts.find(x=>x.difficulty==='Medium')?.count,hard=counts.find(x=>x.difficulty==='Hard')?.count;
   const cal=user.userCalendar||{};let activeDays=Number(cal.totalActiveDays)||0,streakDays=Number(cal.streak)||0;
   try{const calendar=JSON.parse(cal.submissionCalendar||'{}');if(!activeDays)activeDays=Object.keys(calendar).length}catch{}
   $('syncStatus').textContent='LeetCode '+user.username+': lifetime solved '+(total??'—')+' (Easy '+(easy??'—')+', Medium '+(medium??'—')+', Hard '+(hard??'—')+'), '+activeDays+' active days in '+publicData.year+', streak '+streakDays+' days. Public endpoint returned '+recent.length+' recent accepted titles; '+matched+' new Striver matches marked solved. Larger history sync unavailable: '+historyWarning+'. Existing solved marks are preserved.';
  }
 }catch(e){$('syncStatus').textContent='LeetCode sync unavailable: '+e.message+'. Your saved solved progress has not been changed.'}
}
function collectGfgRecords(node,out=[]){
 if(!node)return out;
 if(Array.isArray(node)){for(const x of node)collectGfgRecords(x,out);return out}
 if(typeof node==='object'){
  const title=node.pname||node.question||node.problemName||node.problem_name||node.title||node.name;
  const slug=node.slug||node.problemSlug||node.questionSlug||'';
  const url=node.questionUrl||node.problemUrl||node.url||node.link||(slug?'https://www.geeksforgeeks.org/problems/'+slug+'/':'');
  if(typeof title==='string'&&title.trim().length>2)out.push({title:title.trim(),url:typeof url==='string'?url:'',difficulty:node.difficulty||''});
  for(const v of Object.values(node))if(v&&typeof v==='object')collectGfgRecords(v,out);
 }
 return out;
}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function addGfgQuestion(title,url='',difficulty=''){
 const clean=String(title||'').trim(),n=norm(clean);if(!n)return false;
 const match=items.find(p=>norm(p.title)===n);
 if(match){if(!isSolved(match))progress[match.id]={...progress[match.id],solved:true,date:localDate(),source:'gfg-sync'};return true}
 const id='external-gfg-'+n;
 if(!extraItems.some(p=>p.id===id))extraItems.push({id,title:clean,module:'GeeksforGeeks',difficulty:difficulty||'—',leetcode:'',gfg:validUrl(url)?url:'https://www.geeksforgeeks.org/problems/',tuf:'',video:''});
 progress[id]={...progress[id],solved:true,date:progress[id]?.date||localDate(),source:'gfg-sync'};return true;
}
function addManualGfgQuestion(){
 const title=$('gfgProblemTitle').value.trim(),url=$('gfgProblemUrl').value.trim(),difficulty=$('gfgProblemDifficulty').value;
 if(!title){$('syncStatus').textContent='Enter the GFG problem name first.';return}
 if(url&&!validUrl(url)){$('syncStatus').textContent='Enter a valid http/https problem URL, or leave it blank.';return}
 addGfgQuestion(title,url,difficulty);save();render();$('gfgProblemTitle').value='';$('gfgProblemUrl').value='';
 $('syncStatus').textContent='Added "'+title+'" to your GFG questions.';
}
async function syncGfg(){
 const username=$('gfgUsername').value.trim();
 if(!username){$('syncStatus').textContent='Enter your GeeksforGeeks username first.';return}
 profiles.gfg=username;localStorage.setItem(PROFILE_STORE,JSON.stringify(profiles));
 $('syncStatus').textContent='Syncing…';
 try{
  const c=window.APP_CONFIG||{};
  if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY)throw Error('Supabase configuration is missing');
  const response=await fetch(c.SUPABASE_URL+'/functions/v1/gfg-sync',{method:'POST',headers:{'Content-Type':'application/json','apikey':c.SUPABASE_ANON_KEY},body:JSON.stringify({username})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(payload.error||payload.message||('GFG sync backend returned '+response.status));
  const rows=Array.isArray(payload.problems)?payload.problems:[];
  if(!rows.length)throw Error(payload.error||'GFG returned no individual solved questions.');
  let matched=0,added=0;
  for(const x of rows){
   const title=x.title||x.pname||x.question||'',before=extraItems.length,match=items.find(p=>norm(p.title)===norm(title)),wasSolved=match?isSolved(match):!!progress['external-gfg-'+norm(title)]?.solved;
   addGfgQuestion(title,x.url||x.questionUrl||'',x.difficulty||'');
   if(match){if(!wasSolved)matched++}else if(extraItems.length>before)added++;
  }
  save();render();$('syncStatus').textContent='GFG '+username+': fetched '+rows.length+' solved questions. '+matched+' Striver questions matched and '+added+' GFG-only questions added. Existing solved progress was preserved.';
 }catch(e){$('syncStatus').textContent='GFG sync failed: '+(e.message||'Unknown error')+'. The function is deployed, but GFG did not provide a usable solved-question list. Manual question addition is available below.'}
}
async function initAuth(){
 const c=window.APP_CONFIG||{};
 if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||!window.supabase){$('authStatus').textContent='Cloud account unavailable.';return}
 try{
  supabaseClient=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
  const {data}=await supabaseClient.auth.getSession();session=data.session;updateAuthUI();
  if(session)await cloudLoad();
  supabaseClient.auth.onAuthStateChange(async(_event,s)=>{session=s;updateAuthUI();if(session)await cloudLoad()});
 }catch(e){$('authStatus').textContent='Could not connect to cloud account.'}
}
function updateAuthUI(){
 $('signOut').hidden=!session;$('signIn').hidden=!!session;$('signUp').hidden=!!session;
 $('authStatus').textContent=session?'Signed in · cloud sync enabled':'Not signed in';const role=session?.user?.app_metadata?.role;$('adminPanel').hidden=role!=='admin';
}
async function cloudLoad(){
 if(!session)return;
 const {data,error}=await supabaseClient.from('user_progress').select('progress').eq('user_id',session.user.id).maybeSingle();
 if(error){$('authStatus').textContent='Cloud progress could not be loaded.';return}
 if(data?.progress){progress={...progress,...data.progress};localStorage.setItem(STORE,JSON.stringify(progress));render()}
 $('authStatus').textContent='Cloud progress synced.';
}
async function authAction(kind){
 if(!supabaseClient){$('authStatus').textContent='Cloud account unavailable.';return}
 const email=$('authEmail').value.trim(),password=$('authPassword').value;
 if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){$('authStatus').textContent='Enter a valid email address.';return}
 if(!password){$('authStatus').textContent='Enter your password.';return}
 if(kind==='signup'&&password.length<8){$('authStatus').textContent='Use a password with at least 8 characters.';return}
 const buttons=[$('signUp'),$('signIn')];buttons.forEach(b=>b.disabled=true);
 $('authStatus').textContent=kind==='signup'?'Creating account…':'Signing in…';
 try{
  let res;
  if(kind==='signup')res=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:'https://kshorya07.github.io/striver-dsa-arena/'}});
  else res=await supabaseClient.auth.signInWithPassword({email,password});
  if(res.error)throw res.error;
  session=res.data.session;
  if(session){updateAuthUI();await cloudLoad()}
  else if(kind==='signup'&&res.data.user)$('authStatus').textContent='Account created. If email confirmation is enabled in Supabase, open the confirmation email, then return here and sign in. If confirmation is disabled, try signing in now.';
  else $('authStatus').textContent='No login session was returned. Check whether email confirmation is required in Supabase Auth.';
 }catch(e){$('authStatus').textContent='Could not '+(kind==='signup'?'create account: ':'sign in: ')+(e.message||'Unknown authentication error')}
 finally{buttons.forEach(b=>b.disabled=false)}
}
['search','topic','status','difficulty','hideSolved'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));
$('randomPick').addEventListener('click',()=>{const candidates=[...items,...extraItems].filter(p=>!isSolved(p));if(!candidates.length){$('loadedCount').textContent='Everything is solved — great work!';return}const p=candidates[Math.floor(Math.random()*candidates.length)];$('search').value=p.title;$('topic').value='';$('status').value='all';$('difficulty').value='';$('hideSolved').checked=false;render();$('problemRows').querySelector('tr')?.scrollIntoView({behavior:'smooth',block:'center'});});
$('activityHeatmap').addEventListener('click',event=>{const cell=event.target.closest('[data-activity-date]');if(cell)showActivityDay(cell.dataset.activityDate)});
function openDialog(id){
 const dialog=$(id);
 if(!dialog)return;
 if(typeof dialog.showModal==='function'){
  if(!dialog.open)dialog.showModal();
 }else{
  dialog.setAttribute('open','');
 }
}
function closeDialog(id){
 const dialog=$(id);
 if(!dialog)return;
 if(typeof dialog.close==='function'&&dialog.open)dialog.close();
 else dialog.removeAttribute('open');
}
$('syncOpen').addEventListener('click',()=>openDialog('syncDialog'));
$('cloudOpen').addEventListener('click',()=>{
 openDialog('accountDialog');
 if(!supabaseClient)$('authStatus').textContent='Connecting to cloud account…';
});
document.querySelectorAll('[data-close]').forEach(button=>{
 button.addEventListener('click',()=>closeDialog(button.dataset.close));
});
document.querySelectorAll('dialog.app-dialog').forEach(dialog=>{
 dialog.addEventListener('click',event=>{
  if(event.target===dialog)closeDialog(dialog.id);
 });
});
function downloadBackup(){const payload={version:2,exportedAt:new Date().toISOString(),progress,extraItems,profiles};const b=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='striver-arena-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('exportStatus').textContent='Backup downloaded.'}
$('export').onclick=()=>{const solved=Object.values(progress).filter(v=>v.solved).length;$('exportSummary').textContent=solved+' solved marks · '+extraItems.length+' custom questions · sync profiles included';openDialog('exportDialog')};$('downloadExport').onclick=downloadBackup;

$('syncLeetCode').onclick=syncLeetCode;$('syncGfg').onclick=syncGfg;$('addGfgProblem').onclick=addManualGfgQuestion;$('signUp').onclick=()=>authAction('signup');$('signIn').onclick=()=>authAction('signin');$('signOut').onclick=async()=>{await supabaseClient.auth.signOut();session=null;updateAuthUI()};
$('adminLoad').onclick=loadAdminUsers;
$('closeUserDetail').onclick=()=>{$('userDetail').hidden=true};
let adminUsers=[];
function loadAdminUsers(){
 if(!session||session.user?.app_metadata?.role!=='admin'){$('adminStatus').textContent='Admin access required.';return}
 $('adminStatus').textContent='Loading user directory…';
 supabaseClient.rpc('admin_user_overview').then(({data,error})=>{
  if(error){$('adminStatus').textContent='Admin access unavailable. This account needs the admin role.';return}
  adminUsers=data||[];
  $('adminRows').innerHTML=adminUsers.map((u,i)=>'<tr><td>'+esc(u.email||'—')+'</td><td>'+esc(u.created_at?new Date(u.created_at).toLocaleDateString():'—')+'</td><td>'+esc(u.last_sign_in_at?new Date(u.last_sign_in_at).toLocaleDateString():'—')+'</td><td>'+Object.values(u.progress||{}).filter(v=>v.solved).length+'</td><td>'+esc(u.updated_at?new Date(u.updated_at).toLocaleDateString():'—')+'</td><td><button class="button button-quiet user-view" data-user-index="'+i+'" type="button">View</button></td></tr>').join('')||'<tr><td colspan="6">No accounts yet.</td></tr>';
  $('adminStatus').textContent=adminUsers.length+' accounts';
  $('adminRows').querySelectorAll('[data-user-index]').forEach(button=>button.addEventListener('click',()=>showUserDetails(Number(button.dataset.userIndex))));
 }).catch(()=>{$('adminStatus').textContent='Could not load user directory.'});
}
function showUserDetails(index){
 const user=adminUsers[index];if(!user)return;
 const state=user.progress||{},all=[...items,...extraItems],known=new Map(all.map(p=>[p.id,p]));
 const entries=Object.entries(state).map(([id,value])=>({id,value:value||{},problem:known.get(id)}));
 const solved=entries.filter(x=>x.value.solved),starred=entries.filter(x=>x.value.starred),revision=entries.filter(x=>x.value.revision);
 $('userDetailEmail').textContent=user.email||'User account';
 $('userDetailMeta').textContent='Joined '+(user.created_at?new Date(user.created_at).toLocaleString():'—')+' · Last sign-in '+(user.last_sign_in_at?new Date(user.last_sign_in_at).toLocaleString():'—');
 $('userMetrics').innerHTML='<div><strong>'+solved.length+'</strong><span>Solved</span></div><div><strong>'+starred.length+'</strong><span>Starred</span></div><div><strong>'+revision.length+'</strong><span>Revision</span></div><div><strong>'+entries.length+'</strong><span>Tracked</span></div>';
 $('userProblemList').innerHTML=solved.length?solved.map(x=>'<div class="user-problem"><span>'+esc(x.problem?.title||'Custom / external problem')+'</span><small>'+esc(x.problem?.module||'Other')+'</small></div>').join(''):'<p class="help-text">No solved roadmap problems recorded yet.</p>';
 $('userDetail').hidden=false;
}

window.toggle=toggle;

const themeStore="striver-arena-theme-v1";
function applyTheme(){
 document.documentElement.dataset.theme="light";
 const themeMeta=document.querySelector('meta[name="theme-color"]');
 if(themeMeta)themeMeta.content="#f6f8fa";
 try{localStorage.removeItem(themeStore)}catch(e){}
}
applyTheme();

// Start once whether this script loads before or after DOMContentLoaded.
let appStarted=false;
function startApp(){
 if(appStarted)return;
 appStarted=true;
 load();
 try{initAuth()}catch(error){console.error('Striver DSA Arena: account initialization failed',error)}
}
if(document.readyState==='loading'){
 document.addEventListener('DOMContentLoaded',startApp,{once:true});
}else{
 startApp();
}
