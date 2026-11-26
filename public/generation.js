import {sections} from './sections.js';

// Keep HTTP status and stage so the UI can distinguish quota, validation and service failures.
export class GenerationError extends Error {
  constructor(message,{status=0,code='',stage=''}={}) {super(message);this.name='GenerationError';this.status=status;this.code=code;this.stage=stage;}
}
export async function requestGeneration(route,project,mode,keepFinance=false,section,fetcher=globalThis.fetch){
  const {dossierRecovery,advisorHistory,...context}=project;
  let r;
  try{r=await fetcher('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:{...context,advisorHistory:[]},mode,keepFinance,section})});}
  catch{throw new GenerationError('Could not reach the local PlanForge server. Check that npm start is still running.',{stage:route,code:'LOCAL_CONNECTION'});}
  let data;try{data=await r.json();}catch{throw new GenerationError(`Invalid response from PlanForge (HTTP ${r.status}).`,{stage:route,status:r.status,code:'INVALID_LOCAL_RESPONSE'});}
  if(!r.ok)throw new GenerationError(data.error||'Generation failed',{status:r.status,code:data.code||`HTTP_${r.status}`,stage:route});
  return data;
}
export function recoverable(error){return [500,502,503,504].includes(error?.status)&&(!error.code||/^HTTP_(500|502|503|504)$/.test(error.code)||['TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT','UND_ERR_SOCKET','ECONNRESET','INVALID_RESPONSE'].includes(error.code));}
const ids=sections.map(s=>s.id);
// Exact context comparison prevents reusing staged drafts after an input change.
function signature(project,mode){return JSON.stringify([mode,project.language,project.seed,project.brief,project.finance,project.aiProfile,project.audience,project.wizard?.answers,project.sources,project.sections]);}
function validDraft(d,mode){return d?.mode===mode&&typeof d.text==='string'&&d.text.trim().length>=80;}
export async function completeDossier(project,mode,{request,approve,progress=()=>{},persist=()=>{}}){
  const key=signature(project,mode);let checkpoint=project.dossierRecovery;
  if(checkpoint?.key!==key){checkpoint=null;delete project.dossierRecovery;}
  if(!checkpoint){
    try{const data=await request('dossier',project);if(data.mode!==mode||!ids.every(id=>typeof data.sections?.[id]==='string'&&data.sections[id].trim()))throw new GenerationError('Incomplete dossier response.',{status:502,stage:'dossier'});return Object.fromEntries(ids.map(id=>[id,{text:data.sections[id],mode:data.mode,updated:new Date().toISOString()}]));}
    catch(error){if(mode!=='live'||!recoverable(error))throw error;if(!await approve(ids.length,error))throw error;checkpoint={key,drafts:{}};project.dossierRecovery=checkpoint;persist();}
  }else{
    const remaining=ids.filter(id=>!validDraft(checkpoint.drafts?.[id],mode)).length;
    if(remaining&&!await approve(remaining,null))throw new GenerationError('Dossier recovery paused.',{stage:'dossier'});
  }
  checkpoint.drafts??={};
  for(const id of ids){
    if(validDraft(checkpoint.drafts[id],mode))continue;
    progress(ids.filter(k=>validDraft(checkpoint.drafts[k],mode)).length+1,ids.length,id);
    // Review the newly generated sections, never the obsolete existing dossier.
    const data=await request('generate',{...project,sections:checkpoint.drafts},false,id);
    if(data.warning||!validDraft(data,mode))throw new GenerationError('Section response incomplete. Retry the dossier to continue.',{status:502,stage:'generate'});
    checkpoint.drafts[id]={text:data.text,mode:data.mode,updated:new Date().toISOString()};persist();
  }
  return Object.fromEntries(ids.map(id=>[id,checkpoint.drafts[id]]));
}
