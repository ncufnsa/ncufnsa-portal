export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. 代理轉發 API 請求至 GAS，解決瀏覽器 CORS 與 405 問題
    if (url.pathname === '/api/gas') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 });
      }
      try {
        const bodyText = await request.text();
        const parsed = JSON.parse(bodyText || '{}');
        const targetUrl = parsed.gasUrl || env.GAS_WEB_APP_URL;

        if (!targetUrl || !targetUrl.startsWith('https://script.google.com/')) {
          return new Response(JSON.stringify({
            ok: false,
            message: '尚未設定有效的 GAS Web App 網址'
          }), {
            status: 400,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        }

        const gasRes = await fetch(targetUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: parsed.action || '',
            token: parsed.token || '',
            payload: parsed.payload || {}
          })
        });

        const resText = await gasRes.text();
        return new Response(resText, {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      } catch (err) {
        return new Response(JSON.stringify({
          ok: false,
          message: 'Worker 轉發失敗：' + err.message
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
    }

    // 2. 靜態資源直接回傳
    if (/\.(css|js|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|json)$/i.test(url.pathname)) {
      return env.ASSETS.fetch(request);
    }

    // 3. 其他 /page 路徑皆回傳 index.html
    const indexRequest = new Request(new URL('/index.html', url.origin), request);
    return env.ASSETS.fetch(indexRequest);
  }
};
