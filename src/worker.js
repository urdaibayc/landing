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

    // http -> https for everything except local development.
    if (!isLocal && url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
