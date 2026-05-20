const express = require('express');
const PDFDocument = require('pdfkit');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const REPORTS_DIR = path.join(__dirname, 'generated');
if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
app.use('/files', express.static(REPORTS_DIR));

const BRAND = { primary: '#0F6E56', light: '#E1F5EE', dark: '#0a3d2b', gray: '#888', border: '#e5ede9' };

app.post('/reports/daily', async (req, res) => {
  try {
    const date = req.body.date ? new Date(req.body.date) : new Date();
    const dateStr = date.toISOString().split('T')[0];
    let buildings = [], alerts = [];
    try {
      const [bRes, aRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/buildings`),
        axios.get(`${BACKEND_URL}/api/alerts/active`),
      ]);
      buildings = bRes.data; alerts = aRes.data;
    } catch {
      buildings = [{ name: 'Engineering Block A', code: 'ENG-A', type: 'Academic', status: 'Normal' }];
    }

    const filename = `campusgrid-daily-${dateStr}-${Date.now()}.pdf`;
    const filePath = path.join(REPORTS_DIR, filename);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header bar
    doc.rect(0, 0, 612, 70).fill(BRAND.primary);
    doc.fontSize(20).fillColor('#fff').text('CampusGrid', 50, 20);
    doc.fontSize(10).fillColor('#9FE1CB').text('University Campus Energy & Facilities Monitor', 50, 44);
    doc.fontSize(14).fillColor('#fff').text('Daily Energy Report', 400, 20, { align: 'right', width: 162 });
    doc.fontSize(10).fillColor('#9FE1CB').text(dateStr, 400, 44, { align: 'right', width: 162 });

    // Summary strip
    const normal = buildings.filter(b => b.status === 'Normal').length;
    const warning = buildings.filter(b => b.status === 'Warning').length;
    const critical = buildings.filter(b => b.status === 'Critical').length;

    doc.rect(50, 85, 512, 50).fill('#f8faf9').stroke(BRAND.border);
    doc.fontSize(10).fillColor(BRAND.dark)
      .text(`Total buildings: ${buildings.length}`, 65, 100)
      .fillColor('#0F6E56').text(`Normal: ${normal}`, 200, 100)
      .fillColor('#854F0B').text(`Warning: ${warning}`, 310, 100)
      .fillColor('#A32D2D').text(`Critical: ${critical}`, 400, 100)
      .fillColor(BRAND.gray).text(`Active alerts: ${alerts.length}`, 470, 100);

    // Buildings table
    let y = 155;
    doc.fontSize(12).fillColor(BRAND.dark).text('Building Status', 50, y);
    y += 18;
    doc.rect(50, y, 512, 22).fill(BRAND.primary);
    doc.fontSize(9).fillColor('#fff')
      .text('Building', 58, y + 6).text('Type', 240, y + 6)
      .text('Code', 330, y + 6).text('Status', 450, y + 6);
    y += 22;

    buildings.forEach((b, i) => {
      const bg = i % 2 === 0 ? '#fff' : '#f8faf9';
      const sc = b.status === 'Normal' ? '#0F6E56' : b.status === 'Warning' ? '#854F0B' : '#A32D2D';
      doc.rect(50, y, 512, 18).fill(bg);
      doc.fontSize(9).fillColor(BRAND.dark)
        .text(b.name || '', 58, y + 4, { width: 175 })
        .text(b.type || '', 240, y + 4)
        .text(b.code || '', 330, y + 4)
        .fillColor(sc).text(b.status || '', 450, y + 4);
      y += 18;
      if (y > 720) { doc.addPage(); y = 50; }
    });

    // Alerts
    y += 15;
    doc.fontSize(12).fillColor(BRAND.dark).text('Active Alerts', 50, y);
    y += 18;
    if (alerts.length === 0) {
      doc.fontSize(10).fillColor('#0F6E56').text('✓ No active alerts — all systems normal', 50, y);
    } else {
      alerts.slice(0, 8).forEach(a => {
        const c = a.severity === 'Critical' ? '#A32D2D' : a.severity === 'Warning' ? '#854F0B' : '#185FA5';
        doc.fontSize(9).fillColor(c).text(`[${a.severity}] ${a.message}`, 50, y, { width: 512 });
        y += 14;
      });
    }

    doc.fontSize(8).fillColor('#aaa').text('CampusGrid — University Energy Monitoring System — Confidential', 50, 780, { align: 'center' });
    doc.end();
    await new Promise(r => stream.on('finish', r));
    res.json({ filePath: `/files/${filename}`, filename });
  } catch (err) {
    res.status(500).json({ error: 'Report generation failed', details: err.message });
  }
});

app.post('/reports/building', async (req, res) => {
  try {
    const { building_id } = req.body;
    let building = { id: building_id, name: `Building ${building_id}`, status: 'Unknown', type: 'N/A', code: 'N/A' };
    try {
      const r = await axios.get(`${BACKEND_URL}/api/buildings/${building_id}`);
      building = r.data;
    } catch {}

    const filename = `building-${building_id}-${Date.now()}.pdf`;
    const filePath = path.join(REPORTS_DIR, filename);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.rect(0, 0, 612, 70).fill(BRAND.primary);
    doc.fontSize(18).fillColor('#fff').text(`CampusGrid`, 50, 18);
    doc.fontSize(11).fillColor('#9FE1CB').text(`Building Report: ${building.name}`, 50, 42);
    doc.fontSize(10).fillColor('#9FE1CB').text(new Date().toLocaleString(), 400, 42, { align: 'right', width: 162 });

    doc.fontSize(11).fillColor(BRAND.dark)
      .text(`Code: ${building.code}`, 50, 90)
      .text(`Type: ${building.type}`, 50, 108)
      .text(`Status: ${building.status}`, 50, 126);

    doc.end();
    await new Promise(r => stream.on('finish', r));
    res.json({ filePath: `/files/${filename}`, filename });
  } catch (err) {
    res.status(500).json({ error: 'Report generation failed' });
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'campusgrid-reports' }));

const PORT = process.env.PORT || 8002;
app.listen(PORT, () => console.log(`CampusGrid Reports Service on port ${PORT}`));
