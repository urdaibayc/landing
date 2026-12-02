/**
 * Entry Worker.
 *
 * The site is static: everything in ./public is served by the ASSETS binding.
 * This Worker exists for the one thing static assets cannot do on their own —
 * redirect the apex domain to the canonical host — and as the place where
 * server-side features (contact form, data API) will live later.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLocal =
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1' ||
      url.hostname === '[::1]';

    // Apex -> canonical, preserving path and query. Always upgrade to https:
    // Cloudflare terminates TLS, so the public URL should never be http.
    if (env.APEX_HOST && env.CANONICAL_HOST && url.hostname === env.APEX_HOST) {
      url.protocol = 'https:';
      url.hostname = env.CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }

    // http -> https in production. Cloudflare's edge sends CF-Visitor on all
    // real traffic; local `wrangler dev` rewrites url.hostname to the first route
    // in wrangler.jsonc without setting CF-Visitor, so checking it avoids a
    // local redirect loop.
    const cfVisitor = request.headers.get('cf-visitor') || '';
    if (!isLocal && url.protocol === 'http:' && cfVisitor.includes('"http"')) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
