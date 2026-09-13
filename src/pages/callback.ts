/**
 * Schritt 2 des GitHub-Logins für das CMS (/admin).
 * GitHub schickt den Browser mit ?code=…&state=… hierher. Wir prüfen den state,
 * tauschen den Code gegen ein Zugriffstoken und reichen es per postMessage an das
 * CMS-Fenster weiter (Netlify/Decap-kompatibles Protokoll, das Sveltia CMS spricht).
 * Benötigt GITHUB_CLIENT_ID und GITHUB_CLIENT_SECRET als Umgebungsvariablen.
 */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { siteOrigin } from '../lib/oauth';

export const prerender = false;

const page = (origin: string, status: 'success' | 'error', payload: Record<string, string>) => {
  // "<" escapen, damit nichts aus dem Payload das <script> vorzeitig schließen kann.
  const js = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const text =
    status === 'success'
      ? 'Anmeldung erfolgreich. Dieses Fenster schließt sich gleich.'
      : `Anmeldung fehlgeschlagen: ${payload.message ?? 'Unbekannter Fehler'}`;

  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Somai Flow · Anmeldung</title>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#2b2520;background:#f4f1ec}p{max-width:28rem;text-align:center;padding:1rem}</style>
</head><body><p>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>
<script>
(function () {
  var origin = ${js(origin)};
  var message = ${js(message)};
  if (!window.opener) { return; }
  window.addEventListener('message', function (e) {
    if (e.origin !== origin) return;
    if (e.data === 'authorizing:github') {
      window.opener.postMessage(message, origin);
    }
  });
  window.opener.postMessage('authorizing:github', origin);
})();
</script></body></html>`;
};

export const GET: APIRoute = async ({ url, cookies }) => {
  const origin = siteOrigin(url);
  const respond = (status: 'success' | 'error', payload: Record<string, string>) =>
    new Response(page(origin, status, payload), {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expected = cookies.get('cms_oauth_state')?.value;
  cookies.delete('cms_oauth_state', { path: '/' });

  if (!code || !state || !expected || state !== expected) {
    return respond('error', { message: 'Ungültiger oder abgelaufener Login-Versuch. Bitte erneut anmelden.' });
  }

  const clientId = getSecret('GITHUB_CLIENT_ID');
  const clientSecret = getSecret('GITHUB_CLIENT_SECRET');
  if (!clientId || !clientSecret) {
    return respond('error', { message: 'Login nicht konfiguriert (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET fehlen).' });
  }

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    error_description?: string;
  };

  if (!data.access_token) {
    return respond('error', { message: data.error_description ?? 'GitHub hat keinen Zugang erteilt.' });
  }

  return respond('success', { token: data.access_token, provider: 'github' });
};
