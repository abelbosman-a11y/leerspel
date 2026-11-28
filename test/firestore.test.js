const { test } = require('node:test');
const assert = require('node:assert/strict');
const { maakFirestoreWolk } = require('../js/gezin.js');

const CODE = 'abcdefghijklmnopqrstuvwxyz0123';
const DOCUMENT = `https://firestore.googleapis.com/v1/projects/leerspel-test/databases/(default)/documents/gezinnen/${CODE}`;

// A pretend `fetch` that answers with `antwoord` and remembers what was asked.
function nepFetch(status, body) {
  const gevraagd = [];
  const fetch = async (url, opties = {}) => {
    gevraagd.push({ url, methode: opties.method || 'GET', body: opties.body && JSON.parse(opties.body) });
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  };
  return { fetch, gevraagd };
}

const wolkMet = (fetch) => maakFirestoreWolk({ projectId: 'leerspel-test', fetch });

test('reading a gezin gives its record and version', async () => {
  const record = { versie: 3, spelers: [], verwijderd: [] };
  const { fetch, gevraagd } = nepFetch(200, { fields: { record: { stringValue: JSON.stringify(record) } }, updateTime: '2026-11-28T10:00:00.123456Z' });
  assert.deepEqual(await wolkMet(fetch).lees(CODE), { record, versie: '2026-11-28T10:00:00.123456Z' });
  assert.deepEqual(gevraagd, [{ url: DOCUMENT, methode: 'GET', body: undefined }]);
});

test('a gezin that is not there yet reads as nothing', async () => {
  assert.equal(await wolkMet(nepFetch(404, {}).fetch).lees(CODE), null);
});

test('a new gezin is written only if it does not exist yet', async () => {
  const { fetch, gevraagd } = nepFetch(200, { updateTime: 't1' });
  const record = { versie: 3, spelers: [], verwijderd: [] };
  assert.deepEqual(await wolkMet(fetch).schrijf(CODE, record, null), { versie: 't1' });
  assert.deepEqual(gevraagd, [{
    url: DOCUMENT + '?currentDocument.exists=false',
    methode: 'PATCH',
    body: { fields: { record: { stringValue: JSON.stringify(record) } } },
  }]);
});

test('an existing gezin is written only if nobody wrote since it was read', async () => {
  const { fetch, gevraagd } = nepFetch(200, { updateTime: 't2' });
  await wolkMet(fetch).schrijf(CODE, { versie: 3, spelers: [], verwijderd: [] }, '2026-11-28T10:00:00.123456Z');
  assert.equal(gevraagd[0].url, DOCUMENT + '?currentDocument.updateTime=2026-11-28T10%3A00%3A00.123456Z');
});

test('a write that lost the race says so', async () => {
  for (const [status, fout] of [[400, 'FAILED_PRECONDITION'], [409, 'ALREADY_EXISTS'], [409, 'ABORTED']]) {
    const { fetch } = nepFetch(status, { error: { status: fout } });
    assert.deepEqual(await wolkMet(fetch).schrijf(CODE, { versie: 3, spelers: [], verwijderd: [] }, 't1'), { conflict: true });
  }
});

test('other answers are errors', async () => {
  await assert.rejects(wolkMet(nepFetch(403, { error: { status: 'PERMISSION_DENIED' } }).fetch).lees(CODE));
  await assert.rejects(wolkMet(nepFetch(500, {}).fetch).schrijf(CODE, {}, 't1'));
});
