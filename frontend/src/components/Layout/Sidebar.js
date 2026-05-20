import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Sidebar = () => {
  const alerts = useSelector(s => s.alerts.active);
  const critical = alerts.filter(a => a.severity === 'Critical').length;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">CG</div>
          <div>
            <div className="logo-text">CampusGrid</div>
            <div className="logo-sub">Energy & Facilities</div>
          </div>
        </div>
      </div>

      <div className="nav-section">Monitor</div>
      <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <Icon d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        Dashboard
      </NavLink>
      <NavLink to="/buildings" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <Icon d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2M5 21H3M9 7h1m-1 4h1m4-4h1m-1 4h1M9 15h6" />
        Buildings
      </NavLink>
      <NavLink to="/alerts" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <Icon d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        Alerts
        {critical > 0 && <span className="nav-badge">{critical}</span>}
      </NavLink>

      <div className="nav-section">Reports</div>
      <NavLink to="/reports" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
        <Icon d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        Reports
      </NavLink>

      <div className="sidebar-footer">
        <div className="live-indicator">
          <div className="live-dot"></div>
          Live data streaming
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
