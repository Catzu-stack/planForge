import {showConfirmation} from './dialogs.js';
// Optional planning inputs are not validation errors. The review screen uses the
// same value resolution as the editable wizard fields (including explicit zero).
export function planningValue(p,key){
 const a=p.wizard?.answers||{},s=p.seed||{},b=p.brief||{};
 if(Object.hasOwn(a,key)&&a[key]!=null)return a[key];
 if(key==='idea')return s.idea??'';
 if(key==='budget')return s.budget??'';
 if(key==='currency')return s.currency??'';
 if(key==='city'||key==='country'){const parts=String(a.location??s.location??b.location??'').split(',');return (key==='city'?parts[0]:parts.slice(1).join(',')).trim();}
 return b[key]??'';
}
export const hasPlanningValue=v=>v!=null&&(typeof v!=='string'||v.trim()!=='');
// Each field has a specific consequence, not a generic "required" error.
const copy={
 city:['City','Ville','Propose a suitable location assumption; the city remains to be confirmed.','Proposer une hypothèse d’implantation ; la ville restera à confirmer.'],
 country:['Country','Pays','Use a provisional market context; the country remains to be confirmed.','Utiliser un contexte de marché provisoire ; le pays restera à confirmer.'],
 businessStatus:['Business status','Situation de l’entreprise','Use a provisional development-stage assumption.','Utiliser une hypothèse provisoire sur le stade de développement.'],
 products:['Products and services','Produits et services','Recommend an initial range of products or services.','Recommander une offre initiale de produits ou services.'],
 customers:['Target audience','Clientèle cible','Suggest relevant customer segments and explain why they may be suitable.','Proposer des segments de clientèle pertinents et expliquer leur intérêt.'],
 revenue:['Revenue model','Modèle de revenus','Recommend suitable revenue streams.','Recommander des sources de revenus adaptées.'],
 salesChannels:['Sales channels','Canaux de vente','Suggest appropriate sales and distribution channels.','Suggérer des canaux de vente et de distribution adaptés.'],
 resources:['Resources and staffing','Ressources et effectifs','Estimate the equipment, resources and staffing needs.','Estimer les équipements, ressources et effectifs nécessaires.'],
 budget:['Available capital','Capital disponible','Estimate required investment; your actual available capital will remain unknown.','Estimer l’investissement nécessaire ; votre capital réellement disponible restera inconnu.'],
 currency:['Currency','Devise','Suggest a working currency based on the location, subject to confirmation. No conversion is performed.','Suggérer une devise de travail selon le lieu, à confirmer. Aucune conversion ne sera effectuée.'],
 knownPrices:['Prices and expected sales','Prix et ventes prévus','Estimate prices and sales volumes for review.','Estimer les prix et volumes de ventes pour validation.'],
 benefits:['Customer benefits','Bénéfices clients','Suggest the principal customer benefits.','Suggérer les principaux bénéfices clients.'],
 usp:['Value proposition','Proposition de valeur','Propose a differentiated value proposition.','Proposer une offre différenciante.'],
 pricing:['Pricing preferences','Préférences tarifaires','Suggest a pricing strategy.','Suggérer une stratégie tarifaire.'],
 competitors:['Competitors','Concurrents','Outline competitor hypotheses and research needs, not verified competitors.','Présenter des hypothèses concurrentielles et les recherches à mener, sans inventer de concurrents vérifiés.'],
 objectives:['Objectives','Objectifs','Recommend preliminary business objectives.','Recommander des objectifs préliminaires.'],
 name:['Business name','Nom du projet','Suggest a working business name.','Suggérer un nom de travail.'],
 industry:['Industry','Secteur','Infer a provisional industry from the business idea.','Déduire un secteur provisoire à partir de l’idée.'],
 stage:['Development stage','Stade de développement','Suggest a planning-stage assumption.','Suggérer une hypothèse de stade de développement.'],
 partnerships:['Partnerships','Partenariats','Identify potential types of partners.','Identifier des types de partenaires potentiels.'],
 recurring:['Recurring revenue','Revenus récurrents','Consider recurring revenue only where relevant.','Envisager des revenus récurrents uniquement si pertinent.'],
 market:['Market observations','Observations du marché','Propose qualitative market hypotheses and verification tasks.','Proposer des hypothèses qualitatives et des vérifications de marché.'],
 launch:['Launch date','Date de lancement','Suggest a provisional implementation timeline without inventing a confirmed date.','Suggérer un calendrier prévisionnel sans inventer de date confirmée.'],
 employees:['Staffing','Effectifs','Estimate staffing requirements, subject to review.','Estimer les besoins en effectifs, à valider.'],
 funding:['Funding requirements','Besoins de financement','Estimate funding needs without assuming funding is secured.','Estimer les besoins sans supposer que le financement est acquis.'],
 knownCosts:['Startup costs','Coûts de démarrage','Estimate startup and operating costs for review.','Estimer les coûts de démarrage et d’exploitation pour validation.']
};
const core=['city','country','businessStatus','products','customers','revenue','salesChannels','resources','budget','currency','knownPrices'];
const extra=['benefits','usp','pricing','competitors','objectives','name','industry','stage','partnerships','recurring','market','launch','employees','funding','knownCosts'];
export function missingPlanningFields(p,{quick=false,keepFinance=p.wizard?.answers?.keepFinance??(p.financeOrigin==='manual'),includeOptional=false}={}){
 const keys=quick?['city','country','budget','currency']:includeOptional?[...core,...extra]:core;
 return keys.filter(k=>{
  // Locked/accepted financial estimates already supply these assumptions.
  if(keepFinance&&['knownPrices','knownCosts','pricing','currency'].includes(k))return false;
  if(k==='employees'&&!Object.hasOwn(p.wizard?.answers||{},k)&&!Object.hasOwn(p.confirmedBrief||{},k)&&!p.aiProfile&&p.brief?.employees===0)return true;
  if(quick&&['city','country'].includes(k)){const parts=String(p.seed?.location??'').split(',');return !hasPlanningValue((k==='city'?parts[0]:parts.slice(1).join(',')).trim());}
  if(quick&&k==='currency')return !hasPlanningValue(p.seed?.currency);
  if(quick&&k==='budget')return !hasPlanningValue(p.seed?.budget);
  return !hasPlanningValue(planningValue(p,k));
 });
}
export function missingFieldMessage(key,t){const c=copy[key];return c?t(c[2],c[3]):'';}
export function missingFieldLabel(key,t){const c=copy[key];return c?t(c[0],c[1]):key;}
export function confirmationContent(p,t,mode,options={}){
 const missing=missingPlanningFields(p,options);
 const optional=options.quick?[]:missingPlanningFields(p,{...options,includeOptional:true}).filter(key=>!core.includes(key));
 if(!missing.length&&!optional.length)return null;
 const live=mode==='live';
 return {title:t('Continue with incomplete information?','Continuer avec des informations incomplètes ?'),intro:live?t('Would you like to generate your business plan without completing the following fields? Gemini will suggest preliminary assumptions where possible.','Souhaitez-vous générer votre business plan sans renseigner les champs suivants ? Gemini proposera des hypothèses préliminaires lorsque cela est possible.'):t('Would you like to continue without completing the following fields? Demo mode will use illustrative assumptions, not live AI suggestions.','Souhaitez-vous continuer sans renseigner les champs suivants ? Le mode démo utilisera des hypothèses illustratives, sans génération IA en direct.'),items:missing.map(key=>({key,label:missingFieldLabel(key,t),detail:missingFieldMessage(key,t)})),optional:optional.map(key=>({key,label:missingFieldLabel(key,t),detail:missingFieldMessage(key,t)})),optionalTitle:t('Additional optional details','Autres informations facultatives'),note:t('Your existing answers will be preserved. Suggestions are provisional and must be reviewed before use. Other optional details will be developed where relevant.','Vos réponses existantes seront conservées. Les suggestions sont provisoires et doivent être validées avant utilisation. Les autres éléments facultatifs seront développés si pertinent.'),cancel:t('Review my answers','Revoir mes réponses'),proceed:live?t('Generate with AI suggestions','Générer avec les suggestions IA'):t('Generate demo plan','Générer le dossier démo')};
}
// Use the same application-owned dialog as all other confirmations.
export async function confirmIncomplete(p,t,mode,options={}){
 const data=confirmationContent(p,t,mode,options);return data?showConfirmation(data):true;
}
