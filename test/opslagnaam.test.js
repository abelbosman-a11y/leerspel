const { test } = require('node:test');
const assert = require('node:assert/strict');
const { opslagNaamVoor } = require('../js/opslag.js');

// The real game and the test version live on the same site (abelbosman-a11y.github.io), so the
// browser would let them share storage: each saves under the name of its own folder.

test('the real game keeps the name it always had, so no progress is lost', () => {
  assert.equal(opslagNaamVoor({ protocol: 'https:', pathname: '/leerspel/' }), 'leerspel');
  assert.equal(opslagNaamVoor({ protocol: 'https:', pathname: '/leerspel/index.html' }), 'leerspel');
});

test('the test version saves apart from the real game', () => {
  assert.equal(opslagNaamVoor({ protocol: 'https:', pathname: '/leerspel-test/' }), 'leerspel-test');
  assert.equal(opslagNaamVoor({ protocol: 'https:', pathname: '/leerspel-test/index.html' }), 'leerspel-test');
});

test('the local file and a local test server use the usual name', () => {
  assert.equal(opslagNaamVoor({ protocol: 'file:', pathname: '/C:/Users/x/game/index.html' }), 'leerspel');
  assert.equal(opslagNaamVoor({ protocol: 'http:', pathname: '/' }), 'leerspel');
  assert.equal(opslagNaamVoor({ protocol: 'http:', pathname: '/index.html' }), 'leerspel');
});
