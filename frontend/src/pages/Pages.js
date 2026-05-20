import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { resolveAlert } from '../store';
import { alertsAPI, reportsAPI } from '../services/api';
import { useState } from 'react';

const ICONS = { Academic: '🏛️', Admin: '🏢', 'Sports & Games': '🏋️', Recreation: '🎭', 'Food & Beverage': '🍽️', Residential: '🏠' };

export const BuildingsPage = () => {
  const buildings = useSelector(s => s.buildings.list);
  const readings = useSelector(s => s.readings.byBuilding);

  const getLatest = (id, metric) => {
    const d = readings[`${id}_${metric}`];
    return d && d.length > 0 ? d[d.length - 1].value : null;
  };

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Buildings</div>
          <div className="topbar-sub">Live sensor readings across campus</div>
        </div>
      </div>
      <div className="page-content">
        <div className="building-grid">
          {buildings.map(b => {
            const energy = getLatest(b.id, 'EnergyKWh');
            const temp = getLatest(b.id, 'Temperature');
            const co2 = getLatest(b.id, 'CO2ppm');
            const solar = getLatest(b.id, 'SolarGenKWh');
            const occ = getLatest(b.id, 'OccupancyPct');

            return (
              <div key={b.id} className={`building-card ${b.status?.toLowerCase() !== 'normal' ? b.status?.toLowerCase() : ''}`}>
                <div className="bcard-header">
                  <div>
                    <div className="bcard-name">{ICONS[b.type] || '🏢'} {b.name}</div>
                    <div className="bcard-code">{b.code} · {b.type} · {b.floorCount} floors</div>
                  </div>
                  <span className={`status-pill pill-${b.status?.toLowerCase()}`}>{b.status}</span>
                </div>
                <div className="sensor-chips">
                  {energy !== null && <span className="chip">⚡ {energy.toFixed(1)} kWh</span>}
                  {temp !== null && <span className="chip">🌡️ {temp.toFixed(1)}°C</span>}
                  {co2 !== null && <span className={`chip ${co2 > 1000 ? 'pill-critical' : ''}`}>💨 {co2.toFixed(0)} ppm</span>}
                  {occ !== null && <span className="chip">👥 {occ.toFixed(0)}%</span>}
                  {solar !== null && solar > 0 && <span className="chip solar">☀️ {solar.toFixed(1)} kWh</span>}
                  {energy === null && <span style={{ fontSize: 12, color: '#8aaa98' }}>Waiting for readings...</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const AlertsPage = () => {
  const alerts = useSelector(s => s.alerts.active);
  const dispatch = useDispatch();

  const handleResolve = (id) => {
    dispatch(resolveAlert(id));
    alertsAPI.resolve(id).catch(() => {});
    dispatch(resolveAlert(id));
  };

  const critical = alerts.filter(a => a.severity === 'Critical');
  const warning = alerts.filter(a => a.severity === 'Warning');

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Alerts</div>
          <div className="topbar-sub">{alerts.length} active · {critical.length} critical</div>
        </div>
      </div>
      <div className="page-content">
        {alerts.length === 0 && (
          <div className="card"><div className="empty-state"><div className="empty-icon">✅</div>No active alerts — all systems normal</div></div>
        )}

        {critical.length > 0 && (
          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-header">
              <div className="card-title" style={{ color: '#A32D2D' }}>Critical ({critical.length})</div>
            </div>
            {critical.map(a => (
              <div key={a.id} className="alert-item">
                <div className="alert-dot Critical"></div>
                <div style={{ flex: 1 }}>
                  <div className="alert-msg">{a.message}</div>
                  <div className="alert-meta">
                    {a.building?.name} · {new Date(a.createdAt).toLocaleString()}
                    {a.isMLGenerated && <span className="ml-badge">ML</span>}
                  </div>
                </div>
                <button className="resolve-btn" onClick={() => handleResolve(a.id)}>Resolve</button>
              </div>
            ))}
          </div>
        )}

        {warning.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div className="card-title" style={{ color: '#854F0B' }}>Warnings ({warning.length})</div>
            </div>
            {warning.map(a => (
              <div key={a.id} className="alert-item">
                <div className="alert-dot Warning"></div>
                <div style={{ flex: 1 }}>
                  <div className="alert-msg">{a.message}</div>
                  <div className="alert-meta">
                    {a.building?.name} · {new Date(a.createdAt).toLocaleString()}
                    {a.isMLGenerated && <span className="ml-badge">ML</span>}
                  </div>
                </div>
                <button className="resolve-btn" onClick={() => handleResolve(a.id)}>Resolve</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ReportsPage = () => {
  const [loading, setLoading] = useState({});
  const [generated, setGenerated] = useState([]);

  const generate = async (type, label) => {
    setLoading(l => ({ ...l, [type]: true }));
    try {
      const res = type === 'daily'
        ? await reportsAPI.generateDaily(new Date().toISOString())
        : await reportsAPI.generateBuilding(1);
      setGenerated(g => [{ label, filePath: res.data.filePath, generatedAt: new Date().toLocaleString() }, ...g]);
    } catch {
      setGenerated(g => [{ label, filePath: null, generatedAt: new Date().toLocaleString(), error: 'Reports service not available on port 8002.' }, ...g]);
    }
    setLoading(l => ({ ...l, [type]: false }));
  };

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Reports</div>
          <div className="topbar-sub">Generate and download energy compliance reports</div>
        </div>
      </div>
      <div className="page-content">
        {/* Compact report buttons row */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, padding: '14px 16px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border-gray)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 4 }}>📋 Daily Campus Report</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Full summary of all buildings, energy consumption, and alerts for today.</div>
              <button className="btn primary" disabled={loading.daily} onClick={() => generate('daily', 'Daily Campus Report')}>
                {loading.daily ? 'Generating...' : 'Generate'}
              </button>
            </div>
            <div style={{ flex: 1, padding: '14px 16px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border-gray)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 4 }}>🏛️ Building Detail Report</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Sensor readings and energy history for a specific building.</div>
              <button className="btn primary" disabled={loading.building} onClick={() => generate('building', 'Building Report')}>
                {loading.building ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>
        </div>

        {generated.length > 0 && (
          <div className="card">
            <div className="card-header"><div className="card-title">Generated Reports</div></div>
            <div className="generated-list">
              {generated.map((r, i) => (
                <div key={i} className="gen-item">
                  <div>
                    <div className="gen-name">{r.label}</div>
                    <div className="gen-time">{r.generatedAt}</div>
                    {r.error && <div className="gen-err">{r.error}</div>}
                  </div>
                  {r.filePath && <a className="download-link" href={`http://localhost:8002${r.filePath}`} target="_blank" rel="noreferrer">Download PDF</a>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};