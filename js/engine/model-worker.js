import { MODEL } from "./config.mjs";
let engine;
let loading = false;
self.addEventListener("message", async ({data}) => {
  if (data?.type !== "load" || loading || engine) return;
  loading = true;
  try {
    const { pipeline, env } = await import(MODEL.runtime);
    env.allowLocalModels = false;
    env.allowRemoteModels = true;
    env.useBrowserCache = true;
    env.backends.onnx.wasm.numThreads = 1;
    engine = await pipeline("translation", MODEL.id, {
      revision: MODEL.revision, dtype: MODEL.dtype, device: MODEL.device,
      progress_callback: (p) => {
        if (p.status === "progress") self.postMessage({
          type: "progress",
          file: String(p.file ?? ""),
          loaded: Number(p.loaded) || 0,
          total: Number(p.total) || 0,
        });
      },
    });
    self.postMessage({type:"ready"});
  } catch {
    self.postMessage({type:"error", message:"모델을 불러오지 못했습니다. 네트워크 또는 기기 메모리를 확인하세요."});
  } finally { loading = false; }
});
