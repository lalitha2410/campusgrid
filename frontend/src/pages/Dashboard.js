import React from 'react';
import { useSelector } from 'react-redux';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const BUILDING_ICONS = { Academic: '🏛️', Admin: '🏢', 'Sports & Games': '🏋️', Recreation: '🎭', 'Food & Beverage': '🍽️', Residential: '🏠' };

const Dashboard = () => {
  const buildings = useSelector(s => s.buildings.list);
  const alerts = useSelector(s => s.alerts.active);
  const readings = useSelector(s => s.readings.byBuilding);

  const stats = {
    total: buildings.length,
    normal: buildings.filter(b => b.status === 'Normal').length,
    warning: buildings.filter(b => b.status === 'Warning').length,
    critical: buildings.filter(b => b.status === 'Critical').length,
  };

  const energyData = (readings['1_EnergyKWh'] || []).map((r, i) => ({ name: i, value: +r.value.toFixed(1) }));
  const solarData = (readings['2_SolarGenKWh'] || []).map((r, i) => ({ name: i, value: +r.value.toFixed(1) }));
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Operations Dashboard</div>
          <div className="topbar-sub">{today}</div>
        </div>
      </div>

      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Buildings</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-sub">Across campus</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Operational</div>
            <div className="stat-value green">{stats.normal}</div>
            <div className="stat-sub">All systems normal</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Warnings</div>
            <div className="stat-value amber">{stats.warning}</div>
            <div className="stat-sub">Needs attention</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Critical</div>
            <div className="stat-value red">{stats.critical}</div>
            <div className="stat-sub">Immediate action</div>
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Energy — Academic Block 1</div>
              <div className="card-sub">kWh · Live</div>
            </div>
            {energyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={energyData}>
                  <defs>
                    <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1D9E75" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#1D9E75" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" hide />
                  <YAxis tick={{ fontSize: 10, fill: '#8aaa98' }} width={35} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e5ede9' }} />
                  <Area type="monotone" dataKey="value" stroke="#0F6E56" strokeWidth={2} fill="url(#eg)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8aaa98', fontSize: 13 }}>Waiting for live data...</div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Solar Generation — Academic Block 2</div>
              <div className="card-sub">kWh · Live</div>
            </div>
            {solarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={solarData}>
                  <XAxis dataKey="name" hide />
                  <YAxis tick={{ fontSize: 10, fill: '#8aaa98' }} width={35} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: '1px solid #e5ede9' }} />
                  <Line type="monotone" dataKey="value" stroke="#BA7517" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8aaa98', fontSize: 13 }}>Waiting for live data...</div>
            )}
          </div>
        </div>

        <div className="two-col">
          {/* ALL buildings, not just 5 */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Building Status</div>
              <div className="card-sub">{buildings.length} total</div>
            </div>
            {buildings.map(b => (
              <div key={b.id} className="building-row">
                <div className={`building-icon ${b.status?.toLowerCase()}`}>
                  {BUILDING_ICONS[b.type] || '🏢'}
                </div>
                <div>
                  <div className="building-name">{b.name}</div>
                  <div className="building-type">{b.type}</div>
                </div>
                <span className={`status-pill pill-${b.status?.toLowerCase()}`}>{b.status}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Active Alerts</div>
              <div className="card-sub">{alerts.length} unresolved</div>
            </div>
            {alerts.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">✅</div>All systems normal</div>
            ) : (
              alerts.map(a => (
                <div key={a.id} className="alert-item">
                  <div className={`alert-dot ${a.severity}`}></div>
                  <div>
                    <div className="alert-msg">{a.message}</div>
                    <div className="alert-meta">
                      {a.building?.name} · {new Date(a.createdAt).toLocaleTimeString()}
                      {a.isMLGenerated && <span className="ml-badge">ML</span>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;