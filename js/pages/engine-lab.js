import {createModelLoader} from "../engine/model-loader.mjs";
import {countCharacters} from "./translation-state.mjs";
import {translateSegments} from "../engine/sentence-translation.mjs";
const $=id=>document.getElementById(id), modes=["whole","split","chrome"];
const outputs={whole:"",split:"",chrome:""};
let busy=null,generation=0,availability=null,chromeSession=null,chromeAbort=null;
const pair=()=>({source:$("direction").value,target:$("direction").value==="ko"?"zh-Hans":"ko"});
const options=()=>({sourceLanguage:pair().source,targetLanguage:pair().target});
const availableAPI=()=>globalThis.Translator;
function render(){
 const ready=loader.status==="ready",loading=loader.status==="loading",valid=$("input").value.trim()&&countCharacters($("input").value)<=200;
 $("consent").disabled=loading||ready||!!busy;$("load").disabled=!$("consent").checked||loading||ready||!!busy;$("cancel").disabled=!loading&&!ready&&!busy;
 for(const id of ["direction","sample","input","regression","chrome-check","chrome-consent"])$(id).disabled=!!busy;
 $("count").textContent=countCharacters($("input").value)+" / 200자";
 for(const mode of modes){$(mode+"-run").disabled=!!busy||!valid||(mode==="chrome"?(!availableAPI()||availability===null||availability==="unavailable"||(availability!=="available"&&!$("chrome-consent").checked)):!ready);$(mode+"-copy").disabled=!!busy||!outputs[mode];}
}
function clearResults(){generation++;for(const m of modes){outputs[m]="";$(m+"-output").textContent="실행 결과가 여기에 표시됩니다.";$(m+"-status").textContent="";}}
function resetChrome(){chromeSession?.destroy?.();chromeSession=null;availability=null;$("chrome-consent").checked=false;$("chrome-availability").textContent="지원 확인을 눌러 주세요.";}
function stop(){generation++;chromeAbort?.abort();chromeAbort=null;chromeSession?.destroy?.();chromeSession=null;busy=null;loader.cancel();render();}
const loader=createModelLoader({onState:s=>{
 $("model-status").textContent=({idle:"모델 미실행",loading:"모델 준비 중",ready:"M2M100 모델 준비 완료",error:s.message||"모델 준비 실패"})[s.status];
 $("progress").hidden=s.status!=="loading";
 if(s.status==="loading"&&s.total>0){$("progress").max=s.total;$("progress").value=Math.min(s.loaded,s.total);$("file-progress").textContent=s.file+" · "+Math.round(s.loaded/s.total*100)+"% (현재 파일)";}else{$("progress").removeAttribute("value");$("file-progress").textContent="";}
 render();
}});
$("consent").addEventListener("change",render);$("load").addEventListener("click",()=>loader.load($("consent").checked));$("cancel").addEventListener("click",stop);
$("direction").addEventListener("change",()=>{clearResults();resetChrome();$("input").lang=pair().source;render();});
$("sample").addEventListener("click",()=>{clearResults();$("input").value=pair().source==="ko"?"납품 일정을 확인해 주세요.":"请确认一下交货日期。";render();});
$("regression").addEventListener("click",()=>{if(pair().source!=="zh-Hans"){$("direction").value="zh-Hans";resetChrome();}clearResults();$("input").lang="zh-Hans";$("input").value="我是韩国人，你是哪国人？你会说中文吗？";render();});
$("input").addEventListener("input",()=>{clearResults();render();});
$("chrome-consent").addEventListener("change",render);
$("chrome-check").addEventListener("click",async()=>{
 const id=++generation;busy="check";render();try{
 const api=availableAPI();const value=api?await api.availability(options()):"unavailable";
 if(id!==generation)return;availability=value;$("chrome-availability").textContent=({available:"사용 가능",downloadable:"다운로드 필요 — 동의 후 실행",downloading:"모델 다운로드 중 — 동의 후 실행",unavailable:"이 기기 또는 언어 조합에서 사용 불가"})[value]||"지원 상태: "+value;
 }catch{if(id===generation){availability="unavailable";$("chrome-availability").textContent="지원 확인 실패";}}finally{if(id===generation){busy=null;render();}}
});
for(const mode of modes){
 $(mode+"-run").addEventListener("click",async()=>{
 if($(mode+"-run").disabled)return;
 const id=++generation;busy=mode;outputs[mode]="";$(mode+"-output").textContent="";const status=$(mode+"-status");status.textContent="처리 중…";render();
 const request={text:$("input").value,...pair()};let start=performance.now(),count=null;
 try{
 let result;
 if(mode==="chrome"){
 chromeAbort=new AbortController();
 if(!chromeSession){
 const api=availableAPI();
 const session=await api.create({...options(),signal:chromeAbort.signal,monitor(m){m.addEventListener("downloadprogress",e=>{if(id===generation)status.textContent="Chrome 모델 준비 · "+Math.round(e.loaded*100)+"%";});}});
 if(id!==generation){session.destroy?.();return;}chromeSession=session;
 }
 start=performance.now();status.textContent="번역 처리 중…";result=await chromeSession.translate(request.text,{signal:chromeAbort.signal});
 }else if(mode==="split"){
 const r=await translateSegments({...request,translate:req=>loader.translate(req),isCurrent:()=>id===generation});result=r.text;count=r.count;
 }else result=await loader.translate(request);
 if(id!==generation)return;if(typeof result!=="string"||!result.trim())throw new Error("빈 번역 결과");
 outputs[mode]=result;$(mode+"-output").lang=request.target;$(mode+"-output").textContent=result;status.textContent="번역 완료 · "+((performance.now()-start)/1000).toFixed(2)+"초"+(count===null?"":" · "+count+"개 문장");
 }catch(e){if(id===generation)status.textContent=e.message||"실행 실패";}
 finally{if(id===generation){busy=null;chromeAbort=null;render();}}
 });
 $(mode+"-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(outputs[mode]);$(mode+"-status").textContent="결과 복사 완료";}catch{$(mode+"-status").textContent="복사 실패 — 직접 선택해 복사하세요.";}} );
}
window.addEventListener("pagehide",stop);$("input").lang="ko";render();
