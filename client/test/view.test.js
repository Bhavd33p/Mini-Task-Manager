import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthStore } from '../src/authStore.js';
import { renderApp, renderLoginPage } from '../src/view.js';

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const acceptingLogin = async (email) => ({ token: 'fake-jwt', user: { id: 1, email } });

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const rejectingLogin = async () => {
  throw new Error('Invalid credentials');
};

test('AC1: after a successful login, the first authenticated view greets the user by name', async () => {
  const store = createAuthStore(acceptingLogin);
  const session = await store.login('jane.doe@example.com', 'password123');
  assert.ok(session);

  const html = renderApp(store.getSession());

  assert.match(html, /Welcome, Jane Doe!/);
});

test('AC2: the greeting matches the session name exactly, not a hardcoded placeholder', async () => {
  const store = createAuthStore(acceptingLogin);
  await store.login('alex.smith@example.com', 'hunter2');
  const session = store.getSession();
  assert.ok(session);

  const html = renderApp(session);

  assert.match(html, new RegExp(`Welcome, ${session.name}!`));
  assert.doesNotMatch(html, /Welcome, User!/);
  assert.doesNotMatch(html, /Welcome, Guest!/);
});

test('AC3: with no authenticated session, no personalized welcome message is rendered', () => {
  const html = renderApp(null);

  assert.doesNotMatch(html, /Welcome,/);
  assert.equal(html, renderLoginPage());
});

test('AC3: a failed login attempt leaves the public page with no greeting', async () => {
  const store = createAuthStore(rejectingLogin);
  await store.login('jane.doe@example.com', 'totally-wrong-password');

  const html = renderApp(store.getSession());

  assert.doesNotMatch(html, /Welcome,/);
});
