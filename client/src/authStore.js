import { authenticate } from './session.js';

/**
 * Creates an isolated auth session store. The session lives behind this
 * factory (rather than a module-level singleton) so it stays injectable in
 * tests and so each store instance owns its own login state.
 * @param {(email: string, password: string) => Promise<import('./session.js').LoginResult>} [login]
 *   Defaults to calling the real backend's `/api/auth/login`. Tests pass a
 *   fake so the store never makes a network call.
 * @returns {{
 *   login: (email: string, password: string) => Promise<import('./session.js').Session | null>,
 *   logout: () => void,
 *   getSession: () => import('./session.js').Session | null,
 * }}
 */
export function createAuthStore(login) {
  /** @type {import('./session.js').Session | null} */
  let currentSession = null;

  return {
    async login(email, password) {
      currentSession = await authenticate(email, password, login);
      return currentSession;
    },
    logout() {
      currentSession = null;
    },
    getSession() {
      return currentSession;
    },
  };
}
