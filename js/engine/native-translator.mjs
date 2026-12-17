export function createNativeTranslator({api=globalThis.Translator}={}){
 const sessions=new Map(),pending=new Map();let epoch=0;
 const key=(source,target)=>source+"-"+target;
 function prepare(source,target,{signal,onProgress=()=>{}}={}){
  if(!api?.create)return Promise.reject(new Error("이 브라우저는 내장 번역을 지원하지 않습니다."));
  if(!["ko","zh-Hans"].includes(source)||!["ko","zh-Hans"].includes(target)||source===target)return Promise.reject(new Error("지원하지 않는 언어 조합"));
  const k=key(source,target);if(sessions.has(k))return Promise.resolve(sessions.get(k));if(pending.has(k))return pending.get(k);
  const e=epoch;
  // Invoke create synchronously from the click, before awaiting any availability check.
  let request;try{request=api.create({sourceLanguage:source,targetLanguage:target,signal,monitor(m){m.addEventListener("downloadprogress",ev=>onProgress(ev.loaded));}});}catch(err){return Promise.reject(err);}
  const p=Promise.resolve(request).then(s=>{if(e!==epoch||signal?.aborted){s.destroy?.();throw new Error("준비 취소");}sessions.set(k,s);return s;}).finally(()=>{if(pending.get(k)===p)pending.delete(k);});pending.set(k,p);return p;
 }
 async function translate({text,source,target,signal}){
 const s=sessions.get(key(source,target));if(!s)throw new Error("해당 방향의 모델을 먼저 준비하세요.");
 if(typeof text!=="string"||!text.trim())throw new Error("원문을 입력하세요.");
 const result=await s.translate(text,{signal});if(typeof result!=="string"||!result.trim())throw new Error("빈 번역 결과");return result;
 }
 function reset(){epoch++;for(const s of sessions.values())s.destroy?.();sessions.clear();pending.clear();}
 return {supported:!!api?.create,prepare,translate,ready:(s,t)=>sessions.has(key(s,t)),reset};
}
