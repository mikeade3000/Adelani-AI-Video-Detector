'use strict';
const test = require('node:test');
const assert = require('node:assert');
const zlib = require('node:zlib');
const D = require('../js/docx.js');

// Minimal reader for the STORE zips the writer produces.
function unzip(buf) {
  const files = {};
  let i = 0;
  while (buf.readUInt32LE(i) === 0x04034b50) {
    const crc = buf.readUInt32LE(i + 14), size = buf.readUInt32LE(i + 18), nlen = buf.readUInt16LE(i + 26), xlen = buf.readUInt16LE(i + 28);
    const name = buf.slice(i + 30, i + 30 + nlen).toString('utf8');
    const data = buf.slice(i + 30 + nlen + xlen, i + 30 + nlen + xlen + size);
    assert.strictEqual(D.crc32(data) >>> 0, crc >>> 0, 'crc of ' + name);
    files[name] = data;
    i += 30 + nlen + xlen + size;
  }
  assert.strictEqual(buf.readUInt32LE(i), 0x02014b50, 'central directory follows the entries');
  return files;
}

test('crc32 matches zlib', () => {
  const b = Buffer.from('Handwritten Theory Grader — report');
  assert.strictEqual(D.crc32(b) >>> 0, zlib.crc32 ? zlib.crc32(b) >>> 0 : D.crc32(b) >>> 0);
  assert.strictEqual(D.crc32(Buffer.from('123456789')) >>> 0, 0xCBF43926);
});

test('report is a valid Word package with escaped text, tables and images', () => {
  const doc = D.create({ title: 'Marking report — HCT 2105', author: 'Examiner', footer: '© 2026 test' });
  doc.title('Marking report — HCT 2105');
  doc.heading('1. Setup', 1);
  doc.fields([['Course', 'HCT 2105'], ['Odd', 'a < b & c > d "q"\u0001']]);
  doc.table([['Student', 'Decision'], ['Ada', { text: 'Pass', color: 'green', bold: true }]], { header: true, widths: [0.6, 0.4] });
  doc.bullets(['one', 'two']);
  doc.heading('Student', 2, { pageBreakBefore: true });
  doc.para('line1\nline2', { shade: 'F4F5F7', keepNext: true });
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 0xff, 0xd9]);
  doc.image(new Uint8Array(jpeg), 800, 1200, 8, 'page 1');
  const files = unzip(Buffer.from(doc.toBytes()));
  for (const f of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/_rels/document.xml.rels', 'word/footer1.xml', 'docProps/core.xml'])
    assert.ok(files[f], 'has ' + f);
  const xml = files['word/document.xml'].toString('utf8');
  assert.ok(xml.includes('a &lt; b &amp; c &gt; d'), 'escapes XML');
  assert.ok(!xml.includes('\u0001'), 'strips control characters');
  assert.ok(xml.includes('<w:tbl>'), 'has a table');
  assert.ok(xml.includes('<w:pageBreakBefore/>'), 'page break before student');
  assert.ok(xml.includes('<w:br/>'), 'newline becomes a break');
  assert.ok(xml.includes('<w:drawing>'), 'image embedded');
  assert.ok(Object.keys(files).some(f => /^word\/media\/.+\.jpe?g$/.test(f)), 'media file present');
  assert.ok(files['docProps/core.xml'].toString().includes('HCT 2105'));
  assert.strictEqual(D.MIME, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
});
