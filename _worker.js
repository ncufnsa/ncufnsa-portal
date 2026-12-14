export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // 若請求的是靜態資源（css、js、圖片、字型等），直接交由靜態資產處理
    if (/\.(css|js|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|json)$/i.test(url.pathname)) {
      return env.ASSETS.fetch(request);
    }
    // 其他所有 /page 或 /EVT-xxx 路徑，皆回傳 index.html（HTTP 200）
    const indexRequest = new Request(new URL('/index.html', url.origin), request);
    return env.ASSETS.fetch(indexRequest);
  }
};
