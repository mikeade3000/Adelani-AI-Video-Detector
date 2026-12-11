/* SQL Quest on Cloudflare — Worker entry point.
 * Static game files are served by Workers Static Assets (public/). Requests to /api/* reach this
 * Worker, which hands them to the single Platform Durable Object. SQL is graded by the separate
 * grader Worker (src/grader-worker.js). */
export { Platform } from './platform-object.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const platform = env.PLATFORM.get(env.PLATFORM.idFromName('main'));
      return platform.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
