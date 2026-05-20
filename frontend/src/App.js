import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { store, setBuildings, setAlerts } from './store';
import { buildingsAPI, alertsAPI } from './services/api';
import { useRealtimeData } from './hooks/useRealtimeData';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import { BuildingsPage, AlertsPage, ReportsPage } from './pages/Pages';
import './App.css';

const MOCK_BUILDINGS = [
  { id: 1,  name: 'Academic Block 1 (+ Library)', code: 'AB-1',  type: 'Academic',        floorCount: 6, hasSolar: true,  status: 'Normal'   },
  { id: 2,  name: 'Academic Block 2',             code: 'AB-2',  type: 'Academic',        floorCount: 6, hasSolar: true,  status: 'Normal'   },
  { id: 3,  name: 'Central Block',                code: 'CB',    type: 'Admin',           floorCount: 4, hasSolar: false, status: 'Normal'   },
  { id: 4,  name: 'SAC — Games & Gym',            code: 'SAC',   type: 'Sports & Games',  floorCount: 2, hasSolar: false, status: 'Normal'   },
  { id: 5,  name: 'Rock Plaza',                   code: 'ROCK',  type: 'Recreation',      floorCount: 1, hasSolar: false, status: 'Normal'   },
  { id: 6,  name: 'Food Street',                  code: 'FS',    type: 'Food & Beverage', floorCount: 1, hasSolar: false, status: 'Warning'  },
  { id: 7,  name: 'Ladies Hostel 1',              code: 'LH-1',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 8,  name: 'Ladies Hostel 2',              code: 'LH-2',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 9,  name: 'Ladies Hostel 3',              code: 'LH-3',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 10, name: "Men's Hostel 1",               code: 'MH-1',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 11, name: "Men's Hostel 2",               code: 'MH-2',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 12, name: "Men's Hostel 3",               code: 'MH-3',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Warning'  },
  { id: 13, name: "Men's Hostel 4",               code: 'MH-4',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 14, name: "Men's Hostel 5",               code: 'MH-5',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Normal'   },
  { id: 15, name: "Men's Hostel 6",               code: 'MH-6',  type: 'Residential',     floorCount: 5, hasSolar: false, status: 'Critical' },
];

const MOCK_ALERTS = [
  { id: 1, buildingId: 15, severity: 'Critical', message: 'ML anomaly in EnergyKWh — Men\'s Hostel 6 showing abnormally high consumption', isMLGenerated: true,  createdAt: new Date().toISOString(),                  building: { name: "Men's Hostel 6"  } },
  { id: 2, buildingId: 6,  severity: 'Warning',  message: 'CO2 elevated: 1380 ppm (normal: 400–1000) — Food Street',                       isMLGenerated: false, createdAt: new Date(Date.now()-900000).toISOString(), building: { name: 'Food Street'      } },
  { id: 3, buildingId: 12, severity: 'Warning',  message: 'High temperature: 38.4°C — Men\'s Hostel 3 (HVAC check needed)',                 isMLGenerated: false, createdAt: new Date(Date.now()-300000).toISOString(), building: { name: "Men's Hostel 3"  } },
];

const AppContent = () => {
  const dispatch = useDispatch();
  useRealtimeData();

  useEffect(() => {
    const load = async () => {
      try {
        const [bRes, aRes] = await Promise.all([buildingsAPI.getAll(), alertsAPI.getActive()]);
        dispatch(setBuildings(bRes.data));
        dispatch(setAlerts(aRes.data));
      } catch {
        dispatch(setBuildings(MOCK_BUILDINGS));
        dispatch(setAlerts(MOCK_ALERTS));
      }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [dispatch]);

  return (
    <div className="app">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/"          element={<Dashboard />}     />
          <Route path="/buildings" element={<BuildingsPage />} />
          <Route path="/alerts"    element={<AlertsPage />}    />
          <Route path="/reports"   element={<ReportsPage />}   />
        </Routes>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
}
