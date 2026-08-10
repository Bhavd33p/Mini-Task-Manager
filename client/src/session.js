/**
 * @typedef {Object} Session
 * @property {string} email
 * @property {string} name
 * @property {string} token
 */

/**
 * @typedef {Object} LoginResult
 * @property {string} token
 * @property {{ id: number, email: string }} user
 */

/**
 * Calls the backend's real authentication endpoint
 * (`POST /api/auth/login`, see backend/Program.cs — takes the same
 * `email`/`password` shape as `UserLoginDto` and returns the issued JWT
 * plus the persisted user record). This is the production login path.
 * Tests inject a fake `login` function instead, so no network call ever
 * happens under `npm test`.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<LoginResult>}
 */
async function fetchLogin(email, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    throw new Error('Invalid credentials');
  }
  return /** @type {Promise<LoginResult>} */ (response.json());
}

/**
 * The backend's `User` model (backend/Models/User.cs) has no separate
 * "name" field — email is the only identity data an authenticated session
 * actually carries. Derive a readable display name from it rather than
 * inventing one.
 * @param {string} email
 * @returns {string}
 */
function nameFromEmail(email) {
  const localPart = email.split('@')[0] ?? email;
  const words = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));
  return words.length > 0 ? words.join(' ') : email;
}

/**
 * Authenticate against the backend and build the resulting client
 * session. Returns `null` when authentication fails so callers never have
 * to guess whether a session is real.
 * @param {string} email
 * @param {string} password
 * @param {(email: string, password: string) => Promise<LoginResult>} [login]
 * @returns {Promise<Session | null>}
 */
export async function authenticate(email, password, login = fetchLogin) {
  try {
    const result = await login(email, password);
    return {
      email: result.user.email,
      name: nameFromEmail(result.user.email),
      token: result.token,
    };
  } catch {
    return null;
  }
}
