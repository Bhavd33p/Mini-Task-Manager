import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from '../src/session.js';

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const acceptingLogin = async (email) => ({ token: 'fake-jwt', user: { id: 1, email } });

/** @type {(email: string, password: string) => Promise<import('../src/session.js').LoginResult>} */
const rejectingLogin = async () => {
  throw new Error('Invalid credentials');
};

test('authenticate builds a session whose name is derived from the backend session data', async () => {
  const session = await authenticate('jane.doe@example.com', 'correct-password', acceptingLogin);
  assert.ok(session);
  assert.equal(session.email, 'jane.doe@example.com');
  assert.equal(session.name, 'Jane Doe');
});

test('authenticate returns null when the backend rejects the credentials', async () => {
  assert.equal(await authenticate('jane.doe@example.com', 'wrong-password', rejectingLogin), null);
});

test('authenticate passes the submitted email and password through to the login call', async () => {
  /** @type {[string, string] | null} */
  let received = null;
  const session = await authenticate('alex.smith@example.com', 'hunter2', async (email, password) => {
    received = [email, password];
    return { token: 'fake-jwt', user: { id: 2, email } };
  });
  assert.ok(session);
  assert.deepEqual(received, ['alex.smith@example.com', 'hunter2']);
});
