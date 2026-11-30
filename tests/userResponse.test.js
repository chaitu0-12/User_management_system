import assert from 'node:assert/strict';
import test from 'node:test';
import { extractUsers } from '../src/services/userResponse.js';

test('accepts a direct array returned by the backend', () => {
  const users = [{ _id: 'user-1' }];
  assert.equal(extractUsers(users), users);
});

test('accepts users and data response envelopes', () => {
  const users = [{ _id: 'user-1' }];
  assert.equal(extractUsers({ users }), users);
  assert.equal(extractUsers({ data: users }), users);
  assert.equal(extractUsers({ data: { users } }), users);
});

test('accepts an empty user array', () => {
  assert.deepEqual(extractUsers([]), []);
  assert.deepEqual(extractUsers({ users: [] }), []);
});

test('reports an HTML response as a frontend API configuration error', () => {
  assert.throws(
    () => extractUsers('<!doctype html><html><body>Netlify</body></html>'),
    /Netlify API proxy/
  );
});

test('rejects unexpected response shapes instead of passing them to filters', () => {
  assert.throws(() => extractUsers({ message: 'Not a list' }), /Expected a JSON array/);
  assert.throws(() => extractUsers(null), /Expected a JSON array/);
});
