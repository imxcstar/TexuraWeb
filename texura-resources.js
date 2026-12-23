// Only the originating tab can answer requests for its ephemeral resource URLs.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/_texura/')) return;
  event.respondWith(serve(event, url).catch(() => new Response(null,{status:404})));
});
async function serve(event, url) {
  const [, ,key,kind] = url.pathname.split('/');
  const args = JSON.parse(url.searchParams.get('args'));
  const pages = await self.clients.matchAll({ type:'window' });
  const data = await new Promise((resolve,reject) => {
    const timer = setTimeout(reject, 30000);
    for (const page of pages) {
      if (new URL(page.url).pathname !== '/') continue;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = response => { clearTimeout(timer); resolve(response.data); };
      page.postMessage({ key, kind, args }, [port2]);
    }
  });
  if (data.error) return new Response(null,{status:404});
  const bytes = Uint8Array.from(atob(data.bytes), ch => ch.charCodeAt(0));
  const headers = new Headers({ 'Content-Type': data.type, 'Cache-Control':'no-store',
    'Content-Security-Policy': "sandbox; default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'",
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Accept-Ranges':'bytes' });
  if (kind === 'export' || kind === 'plugin-logs' || args.download)
    headers.set('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(data.name || 'download'));
  const range = /^bytes=(\d+)-(\d*)$/.exec(event.request.headers.get('Range') || '');
  if (!range) return new Response(bytes, {headers});
  const start=Number(range[1]), end=Math.min(Number(range[2] || bytes.length-1), bytes.length-1);
  if (start > end) return new Response(null,{status:416});
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.length);
  return new Response(bytes.slice(start,end+1),{status:206,headers});
}
