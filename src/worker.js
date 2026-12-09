/**
 * Entry Worker for the personal landing site (me.urdaibayc.com).
 *
 * Static files in ./public are served by the ASSETS binding.
 * Enforces HTTPS in production, redirects /en -> /, and falls through to static assets.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isLocal =
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1' ||
      url.hostname === '[::1]';

    const cfVisitor = request.headers.get('cf-visitor') || '';
    if (!isLocal && url.protocol === 'http:' && cfVisitor.includes('"http"')) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/en' || url.pathname === '/en/') {
      const target = new URL('/', url);
      target.search = url.search;
      return Response.redirect(target.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
