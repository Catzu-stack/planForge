import {GenerationError} from './generation.js';
// Exclude bulky recovery checkpoints and UI-only state from advisor requests.
export function advisorContext(project,language){
 const {brief,seed,finance,audience,sources,sections,wizard,advisorHistory}=project;
 return {language,brief,seed,finance,audience,sources:String(sources||'').slice(0,12000),sections:Object.fromEntries(Object.entries(sections||{}).map(([k,v])=>[k,{text:String(v?.text||'').slice(0,1500)}])),wizard:{answers:wizard?.answers||{}},advisorHistory:(advisorHistory||[]).slice(-4).map(v=>({question:String(v.question||'').slice(0,2000),answer:String(v.answer||'').slice(0,1500)}))};
}
export async function requestAdvisor(project,kind,question,change,mode,language,fetcher=globalThis.fetch){
 let r;try{r=await fetcher('/api/advisor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:advisorContext(project,language),kind,question,change,mode})});}catch{throw new GenerationError('Could not reach the local PlanForge server. Check npm start.',{code:'LOCAL_CONNECTION',stage:'advisor'});}
 let data;try{data=await r.json();}catch{throw new GenerationError(`Invalid PlanForge response (HTTP ${r.status}).`,{status:r.status,stage:'advisor'});}
 if(!r.ok)throw new GenerationError(data.error||'Advisor request failed.',{status:r.status,code:data.code||`HTTP_${r.status}`,stage:'advisor'});
 if(data.mode!==mode||typeof data.answer!=='string'||!data.answer.trim()||!Array.isArray(data.suggestions)||(kind==='audience'&&!Array.isArray(data.audience)))throw new GenerationError('Invalid advisor response. Retry the request.',{stage:'advisor',code:'INVALID_ADVICE'});
 return data;
}
export function advisorQuestion(action,typed,questions,defaultQuestion=''){
 const input=String(typed||'').trim();
 if(action==='advisor-ask')return input||defaultQuestion;
 return [questions[action]||defaultQuestion,input?`User context: ${input}`:''].filter(Boolean).join('\n');
}

// One bounded retry for recoverable advisor failures, never for provider quota or credentials.
export function advisorRetryable(error){
 const code=error?.code||'';
 if(code==='GENERATION_BUSY')return true;
 if(code==='INVALID_ADVICE'||code==='EMPTY_AI_RESPONSE')return true;
 if(code==='INCOMPLETE_ADVICE')return /MAX_TOKENS|OTHER/i.test(error.message)&&!/(SAFETY|BLOCKLIST|PROHIBITED_CONTENT|RECITATION|SPII)/i.test(error.message);
 return [500,502,503,504].includes(error?.status)&&(/^HTTP_(500|502|503|504)$/.test(code)||['TIMEOUT','EAI_AGAIN','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT','UND_ERR_SOCKET','ECONNRESET','ETIMEDOUT','UNKNOWN_NETWORK_ERROR','INVALID_RESPONSE'].includes(code));
}
export async function requestAdvisorWithRetry(project,kind,question,change,mode,language,{fetcher=globalThis.fetch,onRetry=()=>{},sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),canRetry=()=>true}={}){
 const run=()=>requestAdvisor(project,kind,question,change,mode,language,fetcher);
 try{return await run();}catch(error){
  if(mode!=='live'||!advisorRetryable(error)||!await canRetry(error))throw error;
  onRetry(error);await sleep(1200);return await run();
 }
}
