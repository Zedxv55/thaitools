import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChatLink,
  buildIcoFromPngBuffers,
  buildUtmUrl,
  buildVCardPayload,
  buildWifiQrPayload,
  estimateSerpPixelWidth,
  generateMetaTags,
  generateRobotsTxt,
  generateSitemapXml,
  optimizeSvgCode,
} from './seoWebUtils';

test('generateMetaTags, generateRobotsTxt, and generateSitemapXml produce valid markup', () => {
  const meta = generateMetaTags({
    title: 'ThaiTools <Free>',
    description: 'ศูนย์รวมเครื่องมือฟรี',
    canonicalUrl: 'https://thaitools.example.com/',
    robots: 'index, follow',
  });
  assert.ok(meta.includes('&lt;Free&gt;'));
  assert.ok(meta.includes('rel="canonical"'));

  const robots = generateRobotsTxt({
    allowAll: true,
    disallowPaths: ['/admin'],
    allowPaths: ['/'],
    sitemapUrl: 'https://thaitools.example.com/sitemap.xml',
  });
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Sitemap: https://thaitools.example.com/sitemap.xml'));

  const xml = generateSitemapXml(['https://a.com/', 'https://a.com/', 'invalid-url'], {
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: '2026-03-01',
  });
  assert.equal((xml.match(/<url>/g) ?? []).length, 1);
});

test('SERP width estimator, UTM builder, and SVG optimizer work correctly', () => {
  const px = estimateSerpPixelWidth('กิ๊บ', 20); // 2 base Thai chars + 2 marks -> ~21-22px
  assert.ok(px > 15 && px < 35);

  const utm = buildUtmUrl({
    baseUrl: 'thaitools.example.com/promo',
    source: 'line',
    medium: 'social',
    campaign: 'songkran_2026',
  });
  assert.ok(utm.includes('utm_source=line'));
  assert.ok(utm.includes('utm_campaign=songkran_2026'));

  const minSvg = optimizeSvgCode('<?xml version="1.0"?><!-- comment --><svg xmlns:inkscape="x"><rect width="10" /></svg>');
  assert.equal(minSvg, '<svg><rect width="10" /></svg>');
});

test('chat link, WiFi QR, vCard, and ICO buffer builder produce valid payloads', () => {
  assert.equal(
    buildChatLink({ channel: 'whatsapp', identifier: '081-234-5678', message: 'สวัสดี' }),
    'https://wa.me/66812345678?text=%E0%B8%AA%E0%B8%A7%E0%B8%B1%E0%B8%AA%E0%B8%94%E0%B8%B5',
  );
  assert.equal(
    buildChatLink({ channel: 'line-oa', identifier: 'myshop' }),
    'https://line.me/R/ti/p/%40myshop',
  );

  const wifi = buildWifiQrPayload({ ssid: 'Home;Wifi', password: 'pass:1', encryption: 'WPA', hidden: false });
  assert.equal(wifi, 'WIFI:T:WPA;S:Home\\;Wifi;P:pass\\:1;H:false;;');

  const vcard = buildVCardPayload({ firstName: 'สมชาย', lastName: 'ใจดี', phone: '0812345678' });
  assert.ok(vcard.includes('BEGIN:VCARD'));
  assert.ok(vcard.includes('FN:สมชาย ใจดี'));

  const ico = buildIcoFromPngBuffers([
    { size: 16, pngBytes: new Uint8Array([1, 2, 3, 4]) },
    { size: 32, pngBytes: new Uint8Array([5, 6]) },
  ]);
  assert.equal(ico.length, 6 + 32 + 6);
  assert.equal(ico[2], 1); // ICO type = 1
  assert.equal(ico[4], 2); // 2 images
});
