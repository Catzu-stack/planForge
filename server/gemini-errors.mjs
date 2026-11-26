// Only expose recognized error codes; never log raw errors, headers or credentials.
const hints = {
  ENOTFOUND: 'DNS lookup failed. Check DNS and internet access.',
  EAI_AGAIN: 'Temporary DNS lookup failure. Check DNS and retry.',
  UND_ERR_CONNECT_TIMEOUT: 'Connection to Google timed out. Check firewall, VPN or proxy.',
  UND_ERR_HEADERS_TIMEOUT: 'Google took too long to return response headers. Retry later.',
  UND_ERR_BODY_TIMEOUT: 'Google response stalled. Retry later.',
  UND_ERR_SOCKET: 'Connection closed unexpectedly. Check VPN/proxy or retry.',
  ECONNRESET: 'Connection reset. Check VPN, firewall or proxy.',
  ECONNREFUSED: 'Connection refused. Check proxy or firewall.',
  ETIMEDOUT: 'Network connection timed out. Check network access.',
  ENETUNREACH: 'Network unreachable. Check network configuration.',
  EHOSTUNREACH: 'Google host unreachable. Check network configuration.',
  SELF_SIGNED_CERT_IN_CHAIN: 'TLS certificate not trusted. Check corporate proxy certificates.',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'TLS certificate verification failed. Check trusted CA configuration.',
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: 'TLS issuer not trusted. Check trusted CA configuration.',
  CERT_HAS_EXPIRED: 'TLS certificate expired. Check system clock and certificate chain.',
  ERR_TLS_CERT_ALTNAME_INVALID: 'TLS hostname mismatch. Check proxy and DNS configuration.'
};
export function describeGeminiError(error) {
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') return {code:'TIMEOUT',message:'Gemini request timed out. Retry later; for long dossiers consider increasing GEMINI_TIMEOUT_MS.'};
  const queue=[error], seen=new Set();
  while(queue.length && seen.size<30){const e=queue.shift();if(!e||seen.has(e))continue;seen.add(e);if(Object.hasOwn(hints,e.code))return {code:e.code,message:`${hints[e.code]} (${e.code})`};if(e.cause)queue.push(e.cause);if(Array.isArray(e.errors))queue.push(...e.errors);}
  if(error?.name==='SyntaxError')return {code:'INVALID_RESPONSE',message:'Gemini returned an invalid HTTP response. Check proxy or retry later.'};
  return {code:'UNKNOWN_NETWORK_ERROR',message:'Could not reach Gemini (UNKNOWN_NETWORK_ERROR). Run npm run test:gemini to diagnose.'};
}
export function geminiHttpError(status){return ({400:'Gemini rejected the request. Verify model, API key and configuration.',401:'Invalid API key.',403:'API access denied. Verify key and project.',404:'Model unavailable. Update GEMINI_MODEL in .env.',429:'Gemini quota or rate limit reached. Check AI Studio usage.',500:'Gemini internal error. Retry later.',503:'Gemini temporarily unavailable.',504:'Gemini gateway timed out. Retry later.'})[status]||`Gemini request failed (HTTP ${status}).`;}
export const geminiTimeout=()=>Math.min(600000,Math.max(15000,Number(process.env.GEMINI_TIMEOUT_MS)||180000));
