import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubnetCidr,
  decodeJwtToken,
  escapeHtml,
  explainCronExpression,
  formatSqlQuery,
  generateUlid,
  generateUuidV4,
  jsonToTypeScriptInterfaces,
  minifyCode,
  parseAndConvertColor,
  unescapeHtml,
} from './devUtils';

test('parseAndConvertColor converts HEX and RGB into HSL and CMYK accurately', () => {
  const teal = parseAndConvertColor('#0D9488');
  assert.ok(teal);
  assert.equal(teal.rgb.r, 13);
  assert.equal(teal.rgb.g, 148);
  assert.equal(teal.rgb.b, 136);
  assert.equal(teal.hsl.h, 175);

  const white = parseAndConvertColor('rgb(255, 255, 255)');
  assert.ok(white);
  assert.equal(white.hex, '#FFFFFF');
  assert.equal(white.cmyk.k, 0);

  assert.equal(parseAndConvertColor('not-a-color'), null);
});

test('decodeJwtToken parses header, payload, and checks expiration', () => {
  const b64 = (obj: object) =>
    Buffer.from(JSON.stringify(obj))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '1234', name: 'สมชาย', exp: 2000000000 })}.sig`;
  const decoded = decodeJwtToken(token, 1700000000 * 1000);
  assert.equal(decoded.header.alg, 'HS256');
  assert.equal(decoded.payload.name, 'สมชาย');
  assert.equal(decoded.isExpired, false);
  assert.throws(() => decodeJwtToken('invalid.token'));
});

test('UUID v4, ULID, HTML escape, SQL formatter, and minify work correctly', () => {
  const uuid = generateUuidV4();
  assert.match(uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

  const ulid = generateUlid();
  assert.equal(ulid.length, 26);

  const escaped = escapeHtml('<div class="a">5 > 3 & \'ok\'</div>');
  assert.equal(unescapeHtml(escaped), '<div class="a">5 > 3 & \'ok\'</div>');

  const sql = formatSqlQuery('select id, name from users where active = 1 and role = "admin" order by id desc');
  assert.ok(sql.includes('SELECT'));
  assert.ok(sql.includes('\nFROM users'));
  assert.ok(sql.includes('\nWHERE active = 1'));

  assert.equal(minifyCode('/* comment */\nbody { color: red; }', 'css'), 'body{color:red}');
  assert.equal(minifyCode('<div>  <!-- hi --> <p>A</p> </div>', 'html'), '<div><p>A</p></div>');
});

test('calculateSubnetCidr, jsonToTypeScriptInterfaces, and explainCronExpression work accurately', () => {
  const sub = calculateSubnetCidr('192.168.1.45', 24);
  assert.equal(sub.networkAddress, '192.168.1.0');
  assert.equal(sub.broadcastAddress, '192.168.1.255');
  assert.equal(sub.subnetMask, '255.255.255.0');
  assert.equal(sub.usableHosts, 254);

  const ts = jsonToTypeScriptInterfaces('{"user":{"id":1,"name":"ThaiTools"},"tags":["a","b"]}');
  assert.ok(ts.includes('export interface User'));
  assert.ok(ts.includes('tags: string[];'));

  const cron = explainCronExpression('30 9 * * 1-5', new Date('2026-03-01T00:00:00Z'));
  assert.equal(cron.nextRuns.length, 5);
  assert.equal(cron.breakdown.length, 5);
});
