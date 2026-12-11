/* The game's own rules (../sql-quest/js), loaded unchanged so Cloudflare applies exactly the same
 * logic as the browser: content, data access, engine (XP, badges, unlocking), grader, and actions. */
import './global.js';
import '../../sql-quest/js/content.js';
import '../../sql-quest/js/store.js';
import '../../sql-quest/js/engine.js';
import '../../sql-quest/js/grader.js';
import '../../sql-quest/js/actions.js';

export const SQ = globalThis.SQ;
