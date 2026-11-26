import {describeGeminiError,geminiHttpError} from '../server/gemini-errors.mjs';
const key=process.env.GEMINI_API_KEY?.trim();
const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite';
console.log(`Node ${process.version} | Model: ${/^gemini-[\w.-]+$/.test(model)?model:'invalid identifier'} | Key: ${key?'configured':'missing'}`);
if(!key||!/^gemini-[\w.-]+$/.test(model)){console.error('Check .env and GEMINI_MODEL.');process.exit(1);}
const base='https://generativelanguage.googleapis.com/v1beta/models';
const headers={'x-goog-api-key':key,'Content-Type':'application/json'};
async function check(label,url,options={}){
  console.log(`Testing ${label}...`);
  const r=await fetch(url,{...options,headers,signal:AbortSignal.timeout(45000)});
  console.log(`${label}: HTTP ${r.status}`);
  if(!r.ok){console.error(geminiHttpError(r.status));process.exitCode=1;return null;}
  return await r.json();
}
try{
  const metadata=await check('model access',`${base}/${model}`);
  if(metadata){if(!metadata.supportedGenerationMethods?.includes('generateContent')){console.error('Model does not advertise generateContent support.');process.exitCode=1;}else{
    console.log('Model access OK. Testing one small generation request (uses API quota).');
    const result=await check('generation',`${base}/${model}:generateContent`,{method:'POST',body:JSON.stringify({contents:[{parts:[{text:'Reply with the word OK.'}]}],generationConfig:{maxOutputTokens:1024}})});
    if(result){if(result.candidates?.[0]?.content?.parts?.some(p=>!p.thought&&p.text)){console.log('SUCCESS: Gemini returned text.');}else{console.error('Gemini responded but returned no usable text.');process.exitCode=1;}}
  }}
}catch(e){const d=describeGeminiError(e);console.error(`${d.code}: ${d.message}`);process.exitCode=1;}
