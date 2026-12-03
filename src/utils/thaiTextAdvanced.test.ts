import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeKeywordDensity,
  applyRegexFindReplace,
  buildApaCitation,
  convertFancyUnicode,
  convertJsonToCsv,
  convertThaiNumerals,
  countUtf8Bytes,
  dedupeAndSortLines,
  fixThaiKeyboardLayout,
  generateThaiLorem,
  generateUrlSlug,
  joinTextLines,
  morseToText,
  parseCsvToJson,
  segmentThaiWords,
  splitTextToLines,
  textToMorse,
} from './thaiTextAdvanced';

test('fixThaiKeyboardLayout fixes Kedmanee EN<->TH mistyped text', () => {
  assert.equal(fixThaiKeyboardLayout('dbo', 'en-to-th'), 'กิน');
  assert.equal(fixThaiKeyboardLayout('hello', 'auto'), '้ำสสน');
  assert.equal(fixThaiKeyboardLayout('้ำสสน', 'th-to-en'), 'hello');
});

test('segmentThaiWords and convertThaiNumerals work accurately', () => {
  const words = segmentThaiWords('สวัสดีประเทศไทย');
  assert.ok(words.length >= 2);
  assert.equal(convertThaiNumerals('ราคา 1250 บาท', 'thai'), 'ราคา ๑๒๕๐ บาท');
  assert.equal(convertThaiNumerals('ปี ๒๕๖๙', 'arabic'), 'ปี 2569');
});

test('dedupeAndSortLines and generateUrlSlug handle Thai and English', () => {
  const deduped = dedupeAndSortLines('ข\nก\nข\n\nค', {
    dedupe: true,
    sort: 'asc',
    trimLines: true,
    ignoreEmpty: true,
  });
  assert.equal(deduped.result, 'ก\nข\nค');
  assert.equal(generateUrlSlug('คำนวณ ภาษี 2569!', 'keep-thai'), 'คำนวณ-ภาษี-2569');
  assert.equal(generateUrlSlug('Thai Tools 2026!', 'transliterate-en'), 'thai-tools-2026');
});

test('CSV <-> JSON roundtrip handles Thai UTF-8 and quoted commas', () => {
  const csv = 'name,city\n"สมชาย, ใจดี",กรุงเทพฯ\nสมหญิง,เชียงใหม่';
  const json = parseCsvToJson(csv);
  assert.equal(json.length, 2);
  assert.equal(json[0].name, 'สมชาย, ใจดี');
  const backCsv = convertJsonToCsv(JSON.stringify(json));
  assert.ok(backCsv.includes('"สมชาย, ใจดี"'));
});

test('keyword density, Morse code, and UTF-8 byte counter work accurately', () => {
  const density = analyzeKeywordDensity('SEO SEO tools tools tools');
  assert.equal(density.keywords[0].word, 'tools');
  assert.equal(density.keywords[0].count, 3);

  const morse = textToMorse('SOS 2026');
  assert.equal(morse, '... --- ... / ..--- ----- ..--- -....');
  assert.equal(morseToText(morse), 'SOS 2026');

  const bytes = countUtf8Bytes('ก');
  assert.equal(bytes.characters, 1);
  assert.equal(bytes.utf8Bytes, 3);
  assert.equal(bytes.utf16Bytes, 2);
});

test('generateThaiLorem, applyRegexFindReplace, Fancy Unicode, Join/Split, and APA citation work accurately', () => {
  const lorem = generateThaiLorem(2, 2);
  assert.equal(lorem.split('\n\n').length, 2);

  const rx = applyRegexFindReplace('ราคา 100 บาท และ 250 บาท', '\\d+', 'XXX', 'g');
  assert.equal(rx.matchCount, 2);
  assert.equal(rx.result, 'ราคา XXX บาท และ XXX บาท');
  assert.ok(applyRegexFindReplace('abc', '[invalid', '', 'g').error);

  const styles = convertFancyUnicode('ThaiTools');
  assert.ok(styles.length >= 10);
  assert.notEqual(styles[0].text, 'ThaiTools');

  assert.equal(joinTextLines('A\n\n B ', { delimiter: ', ', trimLines: true, skipEmpty: true, quote: "'" }), "'A', 'B'");
  assert.equal(splitTextToLines('A, B, , C', { delimiter: ',', trimItems: true, skipEmpty: true }), 'A\nB\nC');

  const apa = buildApaCitation({
    language: 'th',
    sourceType: 'website',
    authors: 'กรมสรรพากร',
    year: '2569',
    title: 'อัตราภาษีเงินได้บุคคลธรรมดา',
    container: 'เว็บไซต์กรมสรรพากร',
    urlOrDoi: 'https://www.rd.go.th',
    accessDate: '1 มีนาคม 2569',
  });
  assert.ok(apa.includes('กรมสรรพากร. (2569).'));
  assert.ok(apa.includes('สืบค้น 1 มีนาคม 2569, จาก https://www.rd.go.th'));
});
