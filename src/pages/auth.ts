/**
 * Schritt 1 des GitHub-Logins für das CMS (/admin).
 * Sveltia CMS öffnet ein Popup auf /auth?provider=github. Wir merken uns einen
 * Zufallswert (state) im Cookie und schicken den Browser zu GitHub.
 * Benötigt die Umgebungsvariable GITHUB_CLIENT_ID (Vercel → Settings → Environment Variables).
 */
import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { siteOrigin } from '../lib/oauth';

export const prerender = false;

export const GET: APIRoute = ({ url, cookies, redirect }) => {
  const clientId = getSecret('GITHUB_CLIENT_ID');
  if (!clientId) {
    return new Response('Login nicht konfiguriert: GITHUB_CLIENT_ID fehlt.', { status: 500 });
  }

  const state = crypto.randomUUID();
  cookies.set('cms_oauth_state', state, {
    httpOnly: true,
    secure: url.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: new URL('/callback', siteOrigin(url)).toString(),
    scope: 'repo,user',
    state,
  });

  return redirect(`https://github.com/login/oauth/authorize?${params}`, 302);
};
