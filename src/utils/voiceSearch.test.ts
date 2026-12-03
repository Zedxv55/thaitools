import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanVoiceTranscript } from './voiceSearch';

test('cleanVoiceTranscript strips common Thai voice filler phrases', () => {
  assert.equal(cleanVoiceTranscript('ช่วยหาเครื่องมือบีบอัดรูปหน่อยครับ'), 'บีบอัดรูป');
  assert.equal(cleanVoiceTranscript('ค้นหา คำนวณภาษี ค่ะ'), 'คำนวณภาษี');
  assert.equal(cleanVoiceTranscript('เปิด PromptPay ให้หน่อยนะ'), 'PromptPay ให้');
  assert.equal(cleanVoiceTranscript('   รวมไฟล์ PDF   '), 'รวมไฟล์ PDF');
  assert.equal(cleanVoiceTranscript(''), '');
});
