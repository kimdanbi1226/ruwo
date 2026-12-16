import {createModelLoader} from "../engine/model-loader.mjs";
import {countCharacters} from "./translation-state.mjs";
const ids=["consent","load","cancel","model-status","progress","file-progress","direction","sample","input","count","translate","output","translation-status","copy"];
const el=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
let busy=false, output="", generation=0;
const placeholder="모델 실행 결과가 여기에 표시됩니다.";
function render(){
 const ready=loader.status==="ready", loading=loader.status==="loading";
 el.consent.disabled=loading||ready;
 el.load.disabled=!el.consent.checked||loading||ready;
 el.cancel.disabled=!loading&&!ready;
 el.direction.disabled=busy;el.sample.disabled=busy;el.input.disabled=busy;
 el.count.textContent=countCharacters(el.input.value)+" / 200자";
 el.translate.disabled=!ready||busy||!el.input.value.trim()||countCharacters(el.input.value)>200;
 el.copy.disabled=!output||busy;
}
function invalidate(){generation++;busy=false;output="";el.output.textContent=placeholder;el["translation-status"].textContent="";}
const loader=createModelLoader({onState:s=>{
 if(s.status!=="ready"&&s.status!=="loading") invalidate();
 el["model-status"].textContent=({idle:"모델 미실행",loading:"모델 준비 중",ready:"모델 준비 완료 — 번역 테스트 가능",error:s.message||"모델 준비 실패"})[s.status];
 el.progress.hidden=s.status!=="loading";
 if(s.status==="loading"&&s.total>0){el.progress.max=s.total;el.progress.value=Math.min(s.loaded,s.total);el["file-progress"].textContent=s.file+" · "+Math.round(s.loaded/s.total*100)+"% (현재 파일)";}
 else{el.progress.removeAttribute("value");el["file-progress"].textContent="";}
 render();
}});
el.consent.addEventListener("change",render);
el.load.addEventListener("click",()=>loader.load(el.consent.checked));
el.cancel.addEventListener("click",()=>loader.cancel());
el.direction.addEventListener("change",()=>{invalidate();el.input.lang=el.direction.value;render();});
el.sample.addEventListener("click",()=>{invalidate();el.input.value=el.direction.value==="ko"?"납품 일정을 확인해 주세요.":"请确认一下交货日期。";render();});
el.input.addEventListener("input",()=>{invalidate();render();});
el.translate.addEventListener("click",async()=>{
 if(el.translate.disabled)return;
 invalidate();const id=generation;busy=true;render();el["translation-status"].textContent="번역 처리 중…";
 const source=el.direction.value,target=source==="ko"?"zh-Hans":"ko",start=performance.now();
 try{
 const text=await loader.translate({text:el.input.value,source,target});
 if(id!==generation)return;
 output=text;el.output.lang=target;el.output.textContent=text;el["translation-status"].textContent="번역 완료 · "+((performance.now()-start)/1000).toFixed(2)+"초";
 }catch(error){if(id===generation)el["translation-status"].textContent=error.message||"번역 실패";}
 finally{if(id===generation){busy=false;render();}}
});
el.copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(output);el["translation-status"].textContent="결과 복사 완료";}catch{el["translation-status"].textContent="복사 실패 — 결과를 직접 선택해 복사하세요.";}});
window.addEventListener("pagehide",()=>loader.cancel());
el.input.lang="ko";render();
