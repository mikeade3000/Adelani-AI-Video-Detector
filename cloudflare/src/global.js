/* The game files expect a browser-style `window`; on Cloudflare it is the global object. Imported first. */
globalThis.window = globalThis;
