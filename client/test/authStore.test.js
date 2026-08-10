import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthStore } from '../src/authStore.js';

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const acceptingLogin = async (email) => ({ token: 'fake-jwt', user: { id: 1, email } });

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const rejectingLogin = async () => {
  throw new Error('Invalid credentials');
};

test('getSession is null before any login', () => {
  const store = createAuthStore(acceptingLogin);
  assert.equal(store.getSession(), null);
});

test('login with valid credentials populates the session from the backend response', async () => {
  const store = createAuthStore(acceptingLogin);
  const session = await store.login('alex.smith@example.com', 'hunter2');
  assert.ok(session);
  assert.equal(session.name, 'Alex Smith');
  assert.deepEqual(store.getSession(), session);
});

test('login with invalid credentials leaves the session empty', async () => {
  const store = createAuthStore(rejectingLogin);
  await store.login('alex.smith@example.com', 'wrong-password');
  assert.equal(store.getSession(), null);
});

test('logout clears an established session', async () => {
  const store = createAuthStore(acceptingLogin);
  await store.login('jane.doe@example.com', 'password123');
  store.logout();
  assert.equal(store.getSession(), null);
});
