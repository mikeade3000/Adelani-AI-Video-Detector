/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * Minimal Word (.docx) writer for the marking report: headings, paragraphs,
 * tables, bullet lists, page breaks, JPEG images and a footer with page
 * numbers. Runs in the browser and in Node (for tests); no libraries needed.
 * The .docx container is a ZIP file, written here with stored (uncompressed)
 * entries, which Word, LibreOffice and Google Docs all open.
 */
(function (root) {
  'use strict';

  // ------------------------------------------------------------ ZIP (store)

  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    return new Uint8Array(Buffer.from(s, 'utf8'));
  }

  /** files: [{ name, data: string | Uint8Array }] → Uint8Array of a ZIP archive. */
  function zip(files) {
    var parts = [], central = [], offset = 0;
    var d = new Date(), dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = utf8(f.name), data = typeof f.data === 'string' ? utf8(f.data) : f.data, crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (n, p) { return n + p.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]);
    var out = new Uint8Array(all.reduce(function (n, p) { return n + p.length; }, 0)), pos = 0;
    all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  // ------------------------------------------------------------ text

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '$1')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var COLORS = { green: '1E7B34', red: 'B42318', amber: 'B54708', blue: '1D4ED8', grey: '667085', muted: '667085' };

  // A run: { text, bold, italic, color, size (pt), mono }.
  function run(r) {
    if (typeof r === 'string') r = { text: r };
    var pr = '';
    if (r.mono) pr += '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>';
    if (r.bold) pr += '<w:b/>';
    if (r.italic) pr += '<w:i/>';
    if (r.color) pr += '<w:color w:val="' + (COLORS[r.color] || r.color) + '"/>';
    if (r.size) pr += '<w:sz w:val="' + Math.round(r.size * 2) + '"/><w:szCs w:val="' + Math.round(r.size * 2) + '"/>';
    var body = String(r.text === null || r.text === undefined ? '' : r.text).replace(/\r\n?/g, '\n').split('\n').map(function (line, i) {
      return (i ? '<w:br/>' : '') + line.split('\t').map(function (seg, j) { return (j ? '<w:tab/>' : '') + (seg ? '<w:t xml:space="preserve">' + esc(seg) + '</w:t>' : ''); }).join('');
    }).join('');
    return '<w:r>' + (pr ? '<w:rPr>' + pr + '</w:rPr>' : '') + body + '</w:r>';
  }

  function runs(content) { return (Array.isArray(content) ? content : [content]).filter(function (x) { return x !== null && x !== undefined && x !== false; }).map(run).join(''); }

  // Paragraph: content (string | run | runs[]), opts { style, align, keepNext, indent, spaceAfter, shade }.
  function para(content, o) {
    o = o || {};
    var pr = '';
    if (o.style) pr += '<w:pStyle w:val="' + o.style + '"/>';
    if (o.keepNext) pr += '<w:keepNext/>';
    if (o.pageBreakBefore) pr += '<w:pageBreakBefore/>';
    if (o.shade) pr += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.shade + '"/>';
    if (o.spaceAfter !== undefined) pr += '<w:spacing w:after="' + o.spaceAfter + '"/>';
    if (o.indent) pr += '<w:ind w:left="' + o.indent + '"' + (o.hanging ? ' w:hanging="' + o.hanging + '"' : '') + '/>';
    if (o.align) pr += '<w:jc w:val="' + o.align + '"/>';
    return '<w:p>' + (pr ? '<w:pPr>' + pr + '</w:pPr>' : '') + runs(content) + '</w:p>';
  }

  // ------------------------------------------------------------ document

  var PAGE_W = 11906, PAGE_H = 16838, MARGIN = 1080; // A4, 1.9 cm margins (twips)
  var TEXT_W = PAGE_W - 2 * MARGIN;

  function create(meta) {
    meta = meta || {};
    var body = [], media = [];

    var doc = {
      title: function (t) { body.push(para(t, { style: 'Title' })); return doc; },
      heading: function (t, level, o) { body.push(para(t, Object.assign({ style: 'Heading' + (level || 1) }, o || {}))); return doc; },
      para: function (content, o) { body.push(para(content, o)); return doc; },
      small: function (content) { body.push(para(content, { style: 'Small' })); return doc; },
      /** Label: value pairs as a two-column table without borders. */
      fields: function (pairs) {
        pairs = pairs.filter(function (p) { return p && p[1] !== undefined && p[1] !== null && p[1] !== ''; });
        if (!pairs.length) return doc;
        return doc.table(pairs.map(function (p) { return [{ text: p[0], bold: true }, p[1]]; }), { widths: [0.3, 0.7], plain: true });
      },
      bullets: function (items, o) {
        (items || []).forEach(function (it) {
          if (it === null || it === undefined || it === '') return;
          var content = Array.isArray(it) ? ['• '].concat(it) : ['• ', it];
          body.push(para(content, Object.assign({ indent: 360, hanging: 220, spaceAfter: 40 }, o || {})));
        });
        return doc;
      },
      pageBreak: function () { body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); return doc; },
      /**
       * rows: array of arrays of cells. A cell is a string, a number, a run object
       * ({ text, bold, color, fill, align }) or an array of runs.
       * opts: { header: true (first row repeats on each page), widths: fractions, plain: no borders, size }.
       */
      table: function (rows, o) {
        o = o || {};
        if (!rows || !rows.length) return doc;
        var cols = rows.reduce(function (n, r) { return Math.max(n, r.length); }, 0);
        var fr = o.widths || [];
        var total = 0, w = [];
        for (var i = 0; i < cols; i++) { w.push(fr[i] || 1 / cols); total += fr[i] || 1 / cols; }
        w = w.map(function (x) { return Math.floor(TEXT_W * x / total); });
        var xml = '<w:tbl><w:tblPr><w:tblStyle w:val="' + (o.plain ? 'PlainTable' : 'ReportTable') + '"/><w:tblW w:w="' + TEXT_W + '" w:type="dxa"/><w:tblLayout w:type="fixed"/>' +
          '<w:tblLook w:val="04A0" w:firstRow="' + (o.header ? 1 : 0) + '" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr><w:tblGrid>' +
          w.map(function (x) { return '<w:gridCol w:w="' + x + '"/>'; }).join('') + '</w:tblGrid>';
        rows.forEach(function (r, ri) {
          var head = o.header && ri === 0;
          xml += '<w:tr>' + (head ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>');
          for (var c = 0; c < cols; c++) {
            var cell = r[c];
            var obj = cell !== null && typeof cell === 'object' && !Array.isArray(cell) ? cell : null;
            var fill = obj && obj.fill ? obj.fill : head ? 'E8EEF9' : null;
            var content = cell === null || cell === undefined ? '' : Array.isArray(cell) ? cell : obj ? Object.assign({}, obj, { bold: obj.bold || head }) : { text: String(cell), bold: head };
            if (o.size && !Array.isArray(content)) content = Object.assign({ size: o.size }, content);
            xml += '<w:tc><w:tcPr><w:tcW w:w="' + w[c] + '" w:type="dxa"/>' + (fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fill + '"/>' : '') + '</w:tcPr>' +
              para(content, { style: 'TableText', align: obj && obj.align }) + '</w:tc>';
          }
          xml += '</w:tr>';
        });
        body.push(xml + '</w:tbl>' + para('', { style: 'TableGap' }));
        return doc;
      },
      /** A JPEG image (Uint8Array) scaled to fit maxWidthCm (default the text width). */
      image: function (bytes, pxW, pxH, maxWidthCm, caption) {
        if (!bytes || !pxW || !pxH) return doc;
        var id = media.length + 1, rid = 'rIdImg' + id;
        media.push({ name: 'word/media/image' + id + '.jpeg', data: bytes, rid: rid });
        var maxW = Math.min((maxWidthCm || 17) * 360000, TEXT_W * 635);
        var cx = Math.round(maxW), cy = Math.round(maxW * pxH / pxW);
        var maxH = 22 * 360000;
        if (cy > maxH) { cx = Math.round(cx * maxH / cy); cy = maxH; }
        body.push('<w:p><w:pPr><w:jc w:val="center"/><w:keepNext/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
          '<wp:docPr id="' + id + '" name="Picture ' + id + '"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
          '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
          '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + id + '" name="image' + id + '.jpeg"/><pic:cNvPicPr/></pic:nvPicPr>' +
          '<pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
          '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>' +
          '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>');
        if (caption) body.push(para({ text: caption, italic: true, color: 'grey', size: 8.5 }, { align: 'center' }));
        return doc;
      },
      /** The finished .docx file as bytes. */
      toBytes: function () { return zip(parts(meta, body, media)); }
    };
    return doc;
  }

  function parts(meta, body, media) {
    var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    var head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    var document = head + '<w:document ' + NS + '><w:body>' + body.join('') +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="' + PAGE_W + '" w:h="' + PAGE_H + '"/>' +
      '<w:pgMar w:top="' + MARGIN + '" w:right="' + MARGIN + '" w:bottom="' + MARGIN + '" w:left="' + MARGIN + '" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var footer = head + '<w:ftr ' + NS + '><w:p><w:pPr><w:pStyle w:val="Footer"/><w:tabs><w:tab w:val="right" w:pos="' + TEXT_W + '"/></w:tabs></w:pPr>' +
      run({ text: meta.footer || '' }) + '<w:r><w:tab/><w:t xml:space="preserve">Page </w:t></w:r>' +
      '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>' +
      '<w:r><w:t xml:space="preserve"> of </w:t></w:r>' +
      '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>' +
      '</w:p></w:ftr>';
    var rels = head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
      '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
      media.map(function (m) { return '<Relationship Id="' + m.rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + m.name.replace('word/', '') + '"/>'; }).join('') +
      '</Relationships>';
    var font = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/>';
    var pStyle = function (id, name, ppr, rpr, extra) {
      return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>' + (extra || '') + '<w:qFormat/>' +
        (ppr ? '<w:pPr>' + ppr + '</w:pPr>' : '') + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + '</w:style>';
    };
    var border = function (sz, color) { return ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="single" w:sz="' + sz + '" w:space="0" w:color="' + color + '"/>'; }).join(''); };
    var styles = head + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' + font + '<w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      pStyle('Title', 'Title', '<w:spacing w:after="120"/>', '<w:b/><w:color w:val="1F3A68"/><w:sz w:val="40"/><w:szCs w:val="40"/>') +
      pStyle('Heading1', 'heading 1', '<w:keepNext/><w:spacing w:before="320" w:after="120"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="1F3A68"/></w:pBdr><w:outlineLvl w:val="0"/>', '<w:b/><w:color w:val="1F3A68"/><w:sz w:val="30"/><w:szCs w:val="30"/>') +
      pStyle('Heading2', 'heading 2', '<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/>', '<w:b/><w:color w:val="1D4ED8"/><w:sz w:val="25"/><w:szCs w:val="25"/>') +
      pStyle('Heading3', 'heading 3', '<w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/>', '<w:b/><w:color w:val="344054"/><w:sz w:val="21"/><w:szCs w:val="21"/>') +
      pStyle('Small', 'Small', '<w:spacing w:after="60"/>', '<w:color w:val="667085"/><w:sz w:val="17"/><w:szCs w:val="17"/>') +
      pStyle('TableText', 'Table Text', '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="18"/><w:szCs w:val="18"/>') +
      pStyle('TableGap', 'Table Gap', '<w:spacing w:after="60" w:line="120" w:lineRule="auto"/>', '<w:sz w:val="8"/>') +
      pStyle('Footer', 'footer', '', '<w:color w:val="667085"/><w:sz w:val="16"/><w:szCs w:val="16"/>') +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '<w:style w:type="table" w:styleId="ReportTable"><w:name w:val="Report Table"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>' + border(4, 'C8D0DC') + '</w:tblBorders>' +
      '<w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '<w:style w:type="table" w:styleId="PlainTable"><w:name w:val="Plain Table"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>' + border(2, 'EEF1F5').replace(/insideV" w:val="single" w:sz="2"/, 'insideV" w:val="nil" w:sz="0"') + '</w:tblBorders>' +
      '<w:tblCellMar><w:top w:w="20" w:type="dxa"/><w:left w:w="60" w:type="dxa"/><w:bottom w:w="20" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '</w:styles>';
    var settings = head + '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:updateFields w:val="false"/><w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>';
    var now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    var core = head + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + esc(meta.title || 'Report') + '</dc:title><dc:creator>' + esc(meta.author || '') + '</dc:creator>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>';
    var app = head + '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>' + esc(meta.application || 'Handwritten Theory Grader') + '</Application></Properties>';
    var types = head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>';
    var rootRels = head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>';
    return [
      { name: '[Content_Types].xml', data: types },
      { name: '_rels/.rels', data: rootRels },
      { name: 'docProps/core.xml', data: core },
      { name: 'docProps/app.xml', data: app },
      { name: 'word/document.xml', data: document },
      { name: 'word/styles.xml', data: styles },
      { name: 'word/settings.xml', data: settings },
      { name: 'word/footer1.xml', data: footer },
      { name: 'word/_rels/document.xml.rels', data: rels }
    ].concat(media.map(function (m) { return { name: m.name, data: m.data }; }));
  }

  var api = { create: create, zip: zip, crc32: crc32, MIME: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GraderDocx = api;
})(typeof self !== 'undefined' ? self : this);
