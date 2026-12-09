// Run this entire script in the browser DevTools Console on https://leetcode.com
// while logged in to your own account. It downloads accepted submissions as JSON.
// It does not send your password, cookies, or results to any third party.
(async()=>{
 const all=[];let offset=0,hasNext=true;
 while(hasNext){
  const r=await fetch('/api/submissions/?offset='+offset+'&limit=20',{credentials:'include'});
  if(!r.ok)throw new Error('LeetCode returned HTTP '+r.status+' at offset '+offset);
  const j=await r.json();
  const page=j.submissions_dump||j.submissions||[];
  if(!Array.isArray(page))throw new Error('Unexpected LeetCode response format: '+JSON.stringify(j).slice(0,300));
  all.push(...page);
  hasNext=Boolean(j.has_next);
  offset+=page.length;
  console.log('Fetched',all.length,'submission records');
  if(!page.length)break;
  await new Promise(resolve=>setTimeout(resolve,350));
 }
 const accepted=all.filter(x=>x.status_display==='Accepted'||x.statusDisplay==='Accepted'||x.status===10||x.statusCode===10);
 const unique=new Map();
 for(const x of accepted){const slug=x.title_slug||x.titleSlug||x.title||x.title_name;if(slug)unique.set(slug,{title:x.title||x.title_name||slug,titleSlug:x.title_slug||x.titleSlug||'',statusDisplay:'Accepted',timestamp:x.timestamp||x.date||null});}
 const blob=new Blob([JSON.stringify({source:'LeetCode',exportedAt:new Date().toISOString(),totalSubmissions:all.length,acceptedUniqueProblems:[...unique.values()]},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='leetcode-lifetime-accepted.json';a.click();URL.revokeObjectURL(a.href);
 console.log('Exported',unique.size,'unique accepted problems. Import this JSON into Striver DSA Arena.');
})().catch(e=>{console.error(e);alert('LeetCode export failed: '+e.message)});
