// Application-owned confirmation dialogs. Never use window.confirm/alert/prompt.
// A native HTML dialog provides focus containment and inert background content.
let active = false;
export const dialogOpen = () => active;
export function showConfirmation(data){
 if(active || typeof document==='undefined' || typeof document.createElement!=='function')return Promise.resolve(false);
 const dialog=document.createElement('dialog');
 // Unsupported environments fail closed rather than approving a sensitive action.
 if(typeof dialog.showModal!=='function')return Promise.resolve(false);
 const previous=document.activeElement;
 dialog.className='planning-confirm app-confirm'+(data.danger?' app-confirm-danger':'');
 dialog.setAttribute('aria-labelledby','planning-confirm-title');dialog.setAttribute('aria-describedby','planning-confirm-intro');
 const add=(parent,tag,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;parent.append(node);return node;};
 const title=add(dialog,'h2',data.title);title.id='planning-confirm-title';
 const intro=add(dialog,'p',data.intro,'muted app-confirm-message');intro.id='planning-confirm-intro';
 const list=(parent,items)=>{if(!items?.length)return;const ul=add(parent,'ul','','planning-confirm-list');for(const item of items){const li=add(ul,'li');add(li,'strong',item.label);add(li,'p',item.detail);}};
 if(data.items?.length||data.optional?.length){const content=add(dialog,'div','','planning-confirm-content');list(content,data.items);if(data.optional?.length){const details=add(content,'details','','planning-confirm-optional');details.open=!data.items?.length;add(details,'summary',`${data.optionalTitle} (${data.optional.length})`);list(details,data.optional);}}
 if(data.note)add(dialog,'p',data.note,'hint');
 const actions=add(dialog,'div','','actions planning-confirm-actions');const cancel=add(actions,'button',data.cancel,'btn'),proceed=add(actions,'button',data.proceed,data.danger?'btn app-confirm-delete':'btn primary');cancel.type=proceed.type='button';
 active=true;
 return new Promise(resolve=>{let settled=false;const finish=approved=>{if(settled)return;settled=true;dialog.remove();active=false;if(previous?.isConnected&&!previous.disabled)previous.focus();resolve(approved);};
 dialog.addEventListener('close',()=>finish(dialog.returnValue==='generate'),{once:true});
 dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close('cancel');});
 cancel.addEventListener('click',()=>dialog.close('cancel'));proceed.addEventListener('click',()=>dialog.close('generate'));
 try{document.body.append(dialog);dialog.showModal();cancel.focus();}catch{finish(false);}
 });
}
const labels={
 gemini:['Use Google Gemini?','Utiliser Google Gemini ?','Continue with Gemini','Continuer avec Gemini'],
 retry:['Continue AI generation?','Poursuivre la génération IA ?','Retry generation','Relancer la génération'],
 demo:['Replace with demo content?','Remplacer par du contenu démo ?','Replace drafts','Remplacer les brouillons'],
 export:['Export current draft?','Exporter le brouillon actuel ?','Export anyway','Exporter quand même'],
 currency:['Confirm currency change','Confirmer le changement de devise','Confirm currency','Confirmer la devise'],
 delete:['Delete project?','Supprimer le projet ?','Delete project','Supprimer le projet'],
 clear:['Clear draft?','Effacer le brouillon ?','Clear draft','Effacer le brouillon'],
 replace:['Replace existing information?','Remplacer les informations existantes ?','Replace','Remplacer'],
 remove:['Remove audience segment?','Supprimer le segment ?','Remove segment','Supprimer le segment'],
 apply:['Apply suggestion?','Appliquer la suggestion ?','Apply suggestion','Appliquer la suggestion'],
 quick:['Use saved answers?','Utiliser les réponses enregistrées ?','Use saved answers','Utiliser les réponses'],
 estimate:['Confirm financial estimate','Confirmer l’estimation financière','Use estimate','Utiliser l’estimation'],
 refresh:['Refresh audience suggestions?','Actualiser les suggestions de clientèle ?','Refresh suggestions','Actualiser les suggestions']
};
export function confirmAction(t,kind,message){const l=labels[kind]||labels.apply;return showConfirmation({title:t(l[0],l[1]),intro:message,cancel:t('Cancel','Annuler'),proceed:t(l[2],l[3]),danger:['delete','clear','remove'].includes(kind)});}
