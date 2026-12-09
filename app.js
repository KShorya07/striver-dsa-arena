const DATA_URL='data/striver-a2z-474.json';
const STORE='striver-arena-progress-v2', START='2026-12-10';
const PROFILE_STORE='striver-arena-profiles-v1';
let profiles=JSON.parse(localStorage.getItem(PROFILE_STORE)||'{"leetcode":"","gfg":""}');
let items=[], extraItems=JSON.parse(localStorage.getItem('striver-arena-extra-v1')||'[]'), progress=JSON.parse(localStorage.getItem(STORE)||'{}'), supabaseClient=null, session=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const record=p=>progress[p.id]||{};
const isSolved=p=>!!record(p).solved;
const validUrl=u=>/^https?:\/\//i.test(u||'');
function save(){localStorage.setItem(STORE,JSON.stringify(progress));localStorage.setItem('striver-arena-extra-v1',JSON.stringify(extraItems));$('persistLabel').textContent=session?'Cloud account connected · saved locally and synced':'Saved on this browser · '+new Date().toLocaleTimeString();if(session)cloudSave();}
let saveTimer=null;
function cloudSave(){clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{if(!session||!supabaseClient)return;const {error}=await supabaseClient.from('user_progress').upsert({user_id:session.user.id,progress:progress,updated_at:new Date().toISOString()});if(error)$('persistLabel').textContent='Local save OK · cloud save error: '+error.message;else $('persistLabel').textContent='Saved to your cloud account · '+new Date().toLocaleTimeString()},500)}
function links(p){const a=[];if(validUrl(p.leetcode))a.push(['LC',p.leetcode]);if(validUrl(p.gfg))a.push(['GFG',p.gfg]);if(validUrl(p.tuf))a.push(['TUF',p.tuf]);if(validUrl(p.video))a.push(['Video',p.video]);return a.map(x=>'<a target="_blank" rel="noopener" href="'+esc(x[1])+'">'+x[0]+'</a>').join(' ')||'<span class="muted">—</span>'}
function toggle(id,key,value){progress[id]={...progress[id],[key]:value};if(key==='solved'&&value)progress[id].date=localDate();save();render()}
function dayNum(){const a=new Date(START+'T00:00:00'),b=new Date();b.setHours(0,0,0,0);return Math.max(0,Math.floor((b-a)/86400000))}
function todayItems(){return items.slice(dayNum()*5,dayNum()*5+5)}
function streak(){const days={};Object.values(progress).forEach(v=>{if(v.solved&&v.date)days[v.date]=true});let cur=new Date();cur.setHours(0,0,0,0);let n=0;while(days[localDateFrom(cur)]){n++;cur.setDate(cur.getDate()-1)}return n}
function localDateFrom(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function render(){
 const allItems=[...items,...extraItems];const done=allItems.filter(isSolved).length,pct=allItems.length?Math.round(done/allItems.length*100):0;
 $('total').textContent=allItems.length;$('solved').textContent=done;$('remaining').textContent=allItems.length-done;$('streak').textContent=streak()+' days';$('percent').textContent=pct+'%';$('progressBar').style.width=pct+'%';
 const topics=[...new Set([...items,...extraItems].map(p=>p.module))],old=$('topic').value;$('topic').innerHTML='<option value="">All topics</option>'+topics.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');$('topic').value=old;
 const today=todayItems(),todayDone=today.filter(isSolved).length;$('todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});$('todayCount').textContent=todayDone+' / '+today.length+' completed';
 $('todayList').innerHTML=today.map(p=>'<label class="today-row"><input type="checkbox" '+(isSolved(p)?'checked':'')+' onchange="toggle(\''+esc(p.id)+'\',\'solved\',this.checked)"><span><b>'+esc(p.title)+'</b><small>'+esc(p.module)+'</small></span>'+links(p)+'</label>').join('')||'<p>Roadmap complete 🎉</p>';
 const q=$('search').value.toLowerCase(),topic=$('topic').value,status=$('status').value;
 const rows=[...items,...extraItems].map((p,i)=>({...p,order:i+1})).filter(p=>(!q||(p.title+' '+p.module).toLowerCase().includes(q))&&(!topic||p.module===topic)&&(status==='all'||status==='solved'&&isSolved(p)||status==='todo'&&!isSolved(p)||status==='starred'&&record(p).starred||status==='revision'&&record(p).revision));
 $('loadedCount').textContent=rows.length+' shown / '+(items.length+extraItems.length)+' loaded';
 $('problemRows').innerHTML=rows.map(p=>'<tr class="'+(isSolved(p)?'is-solved':'')+'"><td>'+p.order+'</td><td><b>'+esc(p.title)+'</b></td><td>'+esc(p.module)+'</td><td>'+esc(p.difficulty||'—')+'</td><td class="links">'+links(p)+'</td><td><input aria-label="Mark solved" type="checkbox" '+(isSolved(p)?'checked':'')+' onchange="toggle(\''+esc(p.id)+'\',\'solved\',this.checked)"></td><td><button class="star '+(record(p).starred?'on':'')+'" onclick="toggle(\''+esc(p.id)+'\',\'starred\','+(!record(p).starred)+')">★</button></td></tr>').join('')||'<tr><td colspan="7">No matching problems.</td></tr>';
}
async function load(){try{const r=await fetch(DATA_URL);if(!r.ok)throw Error('Question dataset could not be loaded');const d=await r.json();items=d.items||[];if(!items.length)throw Error('Dataset is empty');render()}catch(e){$('problemRows').innerHTML='<tr><td colspan="7">'+esc(e.message)+'</td></tr>';$('loadedCount').textContent='Dataset unavailable'}}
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
 $('syncStatus').textContent='Trying to fetch up to 500 accepted problem titles…';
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
  const title=node.question||node.problemName||node.problem_name||node.title||node.name;
  const url=node.questionUrl||node.questionURL||node.problemUrl||node.url||node.link||'';
  if(typeof title==='string'&&title.trim().length>2)out.push({title:title.trim(),url:typeof url==='string'?url:'',difficulty:node.difficulty||''});
  for(const v of Object.values(node))if(v&&typeof v==='object')collectGfgRecords(v,out);
 }
 return out;
}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
async function fetchGfgSolvedList(username){
 const endpoint='https://geeks-for-geeks-api.vercel.app/'+encodeURIComponent(username);
 const r=await fetch(endpoint,{headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('Solved-list service returned '+r.status);
 const j=await r.json();
 const root=j.solvedStats||j.data?.solvedStats||j.data||j;
 const rows=collectGfgRecords(root);
 const seen=new Set();
 return rows.filter(x=>{const k=norm(x.title);if(!k||seen.has(k))return false;seen.add(k);return true});
}
async function fetchGfgStats(username){
 const r=await fetch('https://gfg-stats.tashif.codes/'+encodeURIComponent(username)+'/stats',{headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('GFG stats service returned '+r.status);
 const j=await r.json();
 if(j.status&&j.status!=='success')throw Error(j.message||'GFG stats service could not find this profile');
 return j.data||j;
}
function addGfgQuestion(title,url='',difficulty=''){
 const clean=String(title||'').trim(),n=norm(clean);
 if(!n)return false;
 const match=items.find(p=>norm(p.title)===n);
 if(match){
  if(!isSolved(match)){progress[match.id]={...progress[match.id],solved:true,date:localDate(),source:'gfg-sync'};}
  return true;
 }
 const id='external-gfg-'+n;
 if(!extraItems.some(p=>p.id===id)){
  extraItems.push({id,title:clean,module:'GeeksforGeeks',difficulty:difficulty||'—',leetcode:'',gfg:validUrl(url)?url:'https://www.geeksforgeeks.org/problems/',tuf:'',video:''});
 }
 progress[id]={...progress[id],solved:true,date:progress[id]?.date||localDate(),source:'gfg-sync'};
 return true;
}
function addManualGfgQuestion(){
 const title=$('gfgProblemTitle').value.trim(),url=$('gfgProblemUrl').value.trim(),difficulty=$('gfgProblemDifficulty').value;
 if(!title){$('syncStatus').textContent='Enter the GFG problem name first.';return}
 if(url&&!validUrl(url)){$('syncStatus').textContent='Enter a valid http/https problem URL, or leave it blank.';return}
 addGfgQuestion(title,url,difficulty);save();render();
 $('gfgProblemTitle').value='';$('gfgProblemUrl').value='';
 $('syncStatus').textContent='Added "'+title+'" to your GFG questions. You can mark it solved/unsolved in the main table.';
}
async function syncGfg(){
 const username=$('gfgUsername').value.trim();
 if(!username){$('syncStatus').textContent='Enter your GeeksforGeeks username first.';return}
 profiles.gfg=username;localStorage.setItem(PROFILE_STORE,JSON.stringify(profiles));
 $('syncStatus').textContent='Fetching your GFG solved questions…';
 try{
  let rows=[],listError='';
  try{rows=await fetchGfgSolvedList(username)}catch(e){listError=e.message}
  if(rows.length){
   let matched=0,added=0;
   for(const x of rows){
    const before=extraItems.length;
    const match=items.find(p=>norm(p.title)===norm(x.title));
    const wasSolved=match?isSolved(match):!!progress['external-gfg-'+norm(x.title)]?.solved;
    addGfgQuestion(x.title,x.url,x.difficulty);
    if(match){if(!wasSolved)matched++}else if(extraItems.length>before)added++;
   }
   save();render();
   $('syncStatus').textContent='GFG '+username+': fetched '+rows.length+' solved problem names. '+matched+' Striver roadmap matches marked solved; '+added+' GFG-only questions added to your tracker. Existing solved marks were preserved.';
   return;
  }
  const stats=await fetchGfgStats(username);
  const total=stats.totalSolved??stats.totalProblemsSolved??'—';
  const diff=stats.byDifficulty||stats.problemsByDifficulty||{};
  const breakdown=['school','basic','easy','medium','hard'].filter(k=>diff[k]!=null).map(k=>k+': '+diff[k]).join(', ');
  $('syncStatus').textContent='GFG profile found: '+total+' total solved'+(breakdown?' ('+breakdown+')':'')+'. However, the public list provider did not return individual question names ('+(listError||'empty solved list')+'). You can still add GFG questions below; they will appear in the main tracker.';
 }catch(e){
  $('syncStatus').textContent='Could not load GFG profile/question list: '+e.message+'. You can still add GFG questions manually below; they will appear in the main tracker.';
 }
}
async function initAuth(){
 const c=window.APP_CONFIG||{};
 if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||!window.supabase){$('authStatus').textContent='Not configured. Create a Supabase project, add URL/key to config.js and run supabase/schema.sql.';return}
 try{
  supabaseClient=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
  const {data}=await supabaseClient.auth.getSession();session=data.session;updateAuthUI();
  if(session)await cloudLoad();
  supabaseClient.auth.onAuthStateChange(async(_event,s)=>{session=s;updateAuthUI();if(session)await cloudLoad()});
 }catch(e){$('authStatus').textContent='Supabase setup error: '+e.message}
}
function updateAuthUI(){$('signOut').hidden=!session;$('signIn').hidden=!!session;$('signUp').hidden=!!session;$('authStatus').textContent=session?'Signed in as '+session.user.email+' · cloud progress enabled':'Not signed in.'}
async function cloudLoad(){if(!session)return;const {data,error}=await supabaseClient.from('user_progress').select('progress').eq('user_id',session.user.id).maybeSingle();if(error){$('authStatus').textContent='Cloud read failed: '+error.message;return}if(data?.progress){progress={...progress,...data.progress};localStorage.setItem(STORE,JSON.stringify(progress));render()}$('authStatus').textContent='Signed in as '+session.user.email+' · progress loaded from cloud.'}
async function authAction(kind){
 if(!supabaseClient){$('authStatus').textContent='Cloud service is not configured. Check config.js and reload.';return}
 const email=$('authEmail').value.trim(),password=$('authPassword').value;
 if(!email||!password){$('authStatus').textContent='Enter your email and password.';return}
 if(kind==='signup'&&password.length<8){$('authStatus').textContent='Use a password with at least 8 characters.';return}
 $('authStatus').textContent=kind==='signup'?'Creating your account…':'Signing in…';
 try{
  const res=kind==='signup'?await supabaseClient.auth.signUp({email,password}):await supabaseClient.auth.signInWithPassword({email,password});
  if(res.error){$('authStatus').textContent='Authentication error: '+res.error.message;return}
  session=res.data.session;
  if(session){updateAuthUI();await cloudLoad()}
  else if(kind==='signup'&&res.data.user)$('authStatus').textContent='Account created. Check your email for the confirmation link, then sign in. If no email arrives, check Supabase Auth email settings.';
  else $('authStatus').textContent='No active session returned. Confirm your email or check Supabase Auth settings.';
 }catch(e){$('authStatus').textContent='Could not connect to authentication service: '+e.message}
}
['search','topic','status'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));
$('export').onclick=()=>{const b=new Blob([JSON.stringify({version:2,progress},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='striver-arena-backup.json';a.click();URL.revokeObjectURL(a.href)};

$('syncLeetCode').onclick=syncLeetCode;$('syncGfg').onclick=syncGfg;$('addGfgProblem').onclick=addManualGfgQuestion;$('signUp').onclick=()=>authAction('signup');$('signIn').onclick=()=>authAction('signin');$('signOut').onclick=async()=>{await supabaseClient.auth.signOut();session=null;updateAuthUI()};
$('adminLoad').onclick=loadAdminUsers;
async function loadAdminUsers(){if(!session){$('adminStatus').textContent='Sign in first with the admin account.';return}$('adminStatus').textContent='Loading registered accounts…';const {data,error}=await supabaseClient.rpc('admin_user_overview');if(error){$('adminStatus').textContent='Admin access denied or SQL not yet applied: '+error.message;return}$('adminRows').innerHTML=(data||[]).map(u=>'<tr><td>'+esc(u.email||'—')+'</td><td><code>'+esc(u.user_id)+'</code></td><td>'+esc(new Date(u.created_at).toLocaleString())+'</td><td>'+esc(u.last_sign_in_at?new Date(u.last_sign_in_at).toLocaleString():'—')+'</td><td>'+Object.values(u.progress||{}).filter(v=>v.solved).length+'</td><td>'+esc(u.updated_at?new Date(u.updated_at).toLocaleString():'—')+'</td></tr>').join('')||'<tr><td colspan="6">No accounts yet.</td></tr>';$('adminStatus').textContent='Loaded '+(data||[]).length+' accounts. Shows account metadata and saved tracker progress only.'}
window.toggle=toggle;
 document.addEventListener('DOMContentLoaded',()=>{});
 if($('lcUsername'))$('lcUsername').value=profiles.leetcode||'';
 if($('gfgUsername'))$('gfgUsername').value=profiles.gfg||'';
 load();initAuth();
