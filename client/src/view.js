/**
 * Renders the public login page. This markup never includes any
 * personalized greeting — it is what unauthenticated visitors see.
 * @returns {string}
 */
export function renderLoginPage() {
  return [
    '<main class="login-page">',
    '  <h1>Sign in</h1>',
    '  <form data-testid="login-form">',
    '    <label>Email <input name="email" type="email" autocomplete="username" /></label>',
    '    <label>Password <input name="password" type="password" autocomplete="current-password" /></label>',
    '    <button type="submit">Sign in</button>',
    '  </form>',
    '</main>',
  ].join('\n');
}

/**
 * Renders the first authenticated view: a greeting built from the
 * signed-in user's session data, never a hardcoded or placeholder name.
 * @param {import('./session.js').Session} session
 * @returns {string}
 */
export function renderWelcome(session) {
  return [
    '<main class="welcome-page">',
    `  <h1 data-testid="welcome-greeting">Welcome, ${session.name}!</h1>`,
    '  <p>You are signed in.</p>',
    '</main>',
  ].join('\n');
}

/**
 * Renders the whole app shell for a given session state: the authenticated
 * welcome view when a session is present, otherwise the public login page.
 * @param {import('./session.js').Session | null} session
 * @returns {string}
 */
export function renderApp(session) {
  return session ? renderWelcome(session) : renderLoginPage();
}
