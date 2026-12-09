const corsHeaders = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,"Content-Type":"application/json"}});
type Problem={title:string,url:string,difficulty:string};
function collectQuestions(value:unknown,out:Problem[]=[]):Problem[]{
 if(!value)return out;
 if(Array.isArray(value)){for(const item of value)collectQuestions(item,out);return out}
 if(typeof value!=="object")return out;
 const row=value as Record<string,unknown>;
 const rawTitle=row.pname||row.question||row.problemName||row.problem_name||row.title||row.name;
 const slug=row.slug||row.problemSlug||row.questionSlug||"";
 if(typeof rawTitle==="string"&&rawTitle.trim()){
  const rawUrl=row.questionUrl||row.problemUrl||row.url||row.link;
  const url=typeof rawUrl==="string"?rawUrl:(typeof slug==="string"&&slug?"https://www.geeksforgeeks.org/problems/"+slug+"/":"");
  out.push({title:rawTitle.trim(),url,difficulty:typeof row.difficulty==="string"?row.difficulty:""});
 }
 for(const child of Object.values(row))if(child&&typeof child==="object")collectQuestions(child,out);
 return out;
}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return json({error:"Use POST."},405);
 try{
  const body=await req.json(),username=String(body.username||"").trim();
  if(!/^[a-zA-Z0-9_.-]{2,60}$/.test(username))return json({error:"Enter a valid GFG username."},400);
  const headers={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36","Accept":"application/json","Origin":"https://www.geeksforgeeks.org","Referer":"https://www.geeksforgeeks.org/"};
  const profileUrl="https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle="+encodeURIComponent(username)+"&article_count=false&redirect=true";
  const profileResponse=await fetch(profileUrl,{headers});
  if(!profileResponse.ok)return json({error:"GFG profile service returned HTTP "+profileResponse.status},502);
  const profile=await profileResponse.json();
  if(!profile?.data&&!profile?.info)return json({error:"GFG could not find this profile."},404);
  const response=await fetch("https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({handle:username,requestType:"",year:"",month:""})});
  if(!response.ok)return json({error:"GFG submissions service returned HTTP "+response.status},502);
  const payload=await response.json();
  if(payload?.status==="failed"||payload?.status==="error")return json({error:"GFG submissions API rejected the request: "+String(payload.message||"unknown response")},502);
  // GFG groups solved problems by difficulty inside result.solvedStats.
  const result=payload?.result??payload?.data?.result??payload?.data??payload;
  const solvedStats=result?.solvedStats??payload?.solvedStats??payload?.data?.solvedStats;
  const source=solvedStats??result;
  const rows=collectQuestions(source),unique=new Map<string,Problem>();
  for(const row of rows){const key=row.title.toLowerCase().replace(/[^a-z0-9]/g,"");if(key&&!unique.has(key))unique.set(key,row)}
  const problems=[...unique.values()];
  if(!problems.length){
   return json({error:"GFG profile was found, but its submissions response contained no readable solved-question names.",debug:{topLevelKeys:Object.keys(payload||{}),resultKeys:result&&typeof result==="object"?Object.keys(result):[],solvedStatsKeys:solvedStats&&typeof solvedStats==="object"?Object.keys(solvedStats):[],status:payload?.status||null}},502);
  }
  return json({username,totalSolved:problems.length,problems});
 }catch(error){return json({error:error instanceof Error?error.message:"Unexpected GFG sync error."},500)}
});