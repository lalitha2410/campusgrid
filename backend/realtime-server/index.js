const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

const BUILDINGS = [
  { id: 1,  code: 'AB-1',  name: 'Academic Block 1 (+ Library)', type: 'Academic',        hasSolar: true  },
  { id: 2,  code: 'AB-2',  name: 'Academic Block 2',             type: 'Academic',        hasSolar: true  },
  { id: 3,  code: 'CB',    name: 'Central Block',                type: 'Admin',           hasSolar: false },
  { id: 4,  code: 'SAC',   name: 'SAC — Games & Gym',            type: 'Sports & Games',  hasSolar: false },
  { id: 5,  code: 'ROCK',  name: 'Rock Plaza',                   type: 'Recreation',      hasSolar: false },
  { id: 6,  code: 'FS',    name: 'Food Street',                  type: 'Food & Beverage', hasSolar: false },
  { id: 7,  code: 'LH-1',  name: 'Ladies Hostel 1',              type: 'Residential',     hasSolar: false },
  { id: 8,  code: 'LH-2',  name: 'Ladies Hostel 2',              type: 'Residential',     hasSolar: false },
  { id: 9,  code: 'LH-3',  name: 'Ladies Hostel 3',              type: 'Residential',     hasSolar: false },
  { id: 10, code: 'MH-1',  name: "Men's Hostel 1",               type: 'Residential',     hasSolar: false },
  { id: 11, code: 'MH-2',  name: "Men's Hostel 2",               type: 'Residential',     hasSolar: false },
  { id: 12, code: 'MH-3',  name: "Men's Hostel 3",               type: 'Residential',     hasSolar: false },
  { id: 13, code: 'MH-4',  name: "Men's Hostel 4",               type: 'Residential',     hasSolar: false },
  { id: 14, code: 'MH-5',  name: "Men's Hostel 5",               type: 'Residential',     hasSolar: false },
  { id: 15, code: 'MH-6',  name: "Men's Hostel 6",               type: 'Residential',     hasSolar: false },
];

const METRICS_BY_TYPE = {
  'Academic':        ['EnergyKWh', 'HVACLoad', 'Temperature', 'Humidity', 'CO2ppm', 'OccupancyPct'],
  'Admin':           ['EnergyKWh', 'HVACLoad', 'Temperature', 'OccupancyPct'],
  'Sports & Games':  ['EnergyKWh', 'Temperature', 'Humidity', 'OccupancyPct'],
  'Recreation':      ['EnergyKWh', 'Temperature', 'OccupancyPct'],
  'Food & Beverage': ['EnergyKWh', 'Temperature', 'Humidity', 'CO2ppm', 'OccupancyPct'],
  'Residential':     ['EnergyKWh', 'Temperature', 'Humidity', 'OccupancyPct'],
};

const units = {
  EnergyKWh: 'kWh', HVACLoad: '%', Temperature: '°C',
  Humidity: '%', CO2ppm: 'ppm', OccupancyPct: '%', SolarGenKWh: 'kWh'
};

const gen = {
  EnergyKWh: (type) => {
    const hour = new Date().getHours();
    const bases = {
      'Academic':        hour >= 8  && hour <= 20 ? 220 : 40,
      'Admin':           hour >= 9  && hour <= 18 ? 120 : 20,
      'Sports & Games':  hour >= 5  && hour <= 22 ? 100 : 15,
      'Recreation':      hour >= 10 && hour <= 22 ? 80  : 15,
      'Food & Beverage': hour >= 7  && hour <= 22 ? 160 : 30,
      'Residential':     hour >= 18 || hour <= 7  ? 180 : 60,
    };
    const base = bases[type] || 100;
    const anomaly = Math.random() < 0.04;
    return +(base + (Math.random() * 60 - 30) + (anomaly ? 280 : 0)).toFixed(2);
  },
  HVACLoad:     ()     => +(Math.random() * 35 + 45).toFixed(1),
  Temperature:  ()     => {
    const hour = new Date().getHours();
    const base = hour >= 11 && hour <= 16 ? 33 : 28; // Andhra Pradesh heat!
    return +(base + Math.random() * 4 - 2).toFixed(1);
  },
  Humidity:     ()     => +(Math.random() * 20 + 60).toFixed(1), // humid AP climate
  CO2ppm:       (type) => {
    const anomaly = Math.random() < 0.04;
    const base = type === 'Food & Beverage' ? 750 : 580;
    return +(anomaly ? Math.random() * 600 + 1300 : base + Math.random() * 250).toFixed(0);
  },
  OccupancyPct: (type) => {
    const hour = new Date().getHours();
    const bases = {
      'Academic':        hour >= 8  && hour <= 17 ? 80  : 5,
      'Admin':           hour >= 9  && hour <= 17 ? 65  : 5,
      'Sports & Games':  (hour >= 5 && hour <= 8) || (hour >= 17 && hour <= 21) ? 85 : 20,
      'Recreation':      hour >= 16 && hour <= 22 ? 75  : 15,
      'Food & Beverage': (hour >= 7 && hour <= 9) || (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 21) ? 95 : 20,
      'Residential':     hour >= 22 || hour <= 6  ? 88  : 30,
    };
    return +((bases[type] || 40) + Math.random() * 12).toFixed(0);
  },
  SolarGenKWh: () => {
    const hour = new Date().getHours();
    const sun = hour >= 6 && hour <= 18 ? Math.sin((hour - 6) * Math.PI / 12) : 0;
    return +(sun * 90 + Math.random() * 10).toFixed(2); // good solar in AP!
  },
};

io.on('connection', socket => {
  socket.on('subscribe', id => socket.join(`building-${id}`));
  socket.on('disconnect', () => {});
});

const simulate = async () => {
  for (const b of BUILDINGS) {
    const metrics = [...(METRICS_BY_TYPE[b.type] || [])];
    if (b.hasSolar) metrics.push('SolarGenKWh');
    for (const metric of metrics) {
      const value = gen[metric]?.(b.type) ?? 0;
      const reading = { buildingId: b.id, metric, value, unit: units[metric], timestamp: new Date().toISOString() };
      io.to(`building-${b.id}`).emit('reading', reading);
      io.emit('live-reading', reading);
      try { await axios.post(`${BACKEND_URL}/api/buildings/${b.id}/readings`, { metric, value, unit: units[metric] }); } catch (_) {}
    }
  }
};

setInterval(simulate, 4000);
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'campusgrid-realtime', campus: 'VIT-AP, Amaravati' }));

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`CampusGrid Realtime — VIT-AP, Amaravati — port ${PORT}`));
