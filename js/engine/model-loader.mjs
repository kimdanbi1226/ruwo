// No download occurs until load() is called with explicit consent.
export function createModelLoader({ workerFactory = () => new Worker(new URL("./model-worker.js", import.meta.url), {type:"module"}), onState = () => {}, timeoutMs = 600000 } = {}) {
  let worker = null, timer = null, status = "idle";
  function emit(next, detail = {}) { status = next; onState({status, ...detail}); }
  function release() { clearTimeout(timer); timer = null; if (worker) worker.terminate(); worker = null; }
  function fail(message) { release(); emit("error", {message}); }
  function load(consent) {
    if (consent !== true || status === "loading" || status === "ready") return false;
    emit("loading");
    try {
      const current = workerFactory();
      worker = current;
      current.onmessage = ({data}) => {
        if (worker !== current || status !== "loading") return;
        if (data?.type === "progress") onState({status:"loading", file:data.file, loaded:data.loaded, total:data.total});
        if (data?.type === "ready") { clearTimeout(timer); timer = null; emit("ready"); }
        if (data?.type === "error") fail(data.message || "모델 로딩 실패");
      };
      current.onerror = () => { if (worker === current) fail("브라우저 모델 실행 오류"); };
      current.onmessageerror = () => { if (worker === current) fail("모델 메시지 처리 오류"); };
      timer = setTimeout(() => { if (worker === current && status === "loading") fail("모델 로딩 제한 시간 초과"); }, timeoutMs);
      current.postMessage({type:"load"});
      return true;
    } catch { fail("이 브라우저에서 모델을 시작할 수 없습니다."); return false; }
  }
  function cancel() { release(); emit("idle"); }
  return {load, cancel, get status() { return status; }};
}
