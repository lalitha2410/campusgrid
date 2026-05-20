import { configureStore, createSlice } from '@reduxjs/toolkit';

const buildingsSlice = createSlice({
  name: 'buildings',
  initialState: { list: [], loading: false },
  reducers: {
    setBuildings: (s, a) => { s.list = a.payload; },
    setLoading: (s, a) => { s.loading = a.payload; },
    updateStatus: (s, a) => {
      const b = s.list.find(x => x.id === a.payload.id);
      if (b) b.status = a.payload.status;
    },
  },
});

const readingsSlice = createSlice({
  name: 'readings',
  initialState: { byBuilding: {} },
  reducers: {
    addReading: (s, a) => {
      const { buildingId, metric, value, timestamp } = a.payload;
      const key = `${buildingId}_${metric}`;
      if (!s.byBuilding[key]) s.byBuilding[key] = [];
      s.byBuilding[key] = [...s.byBuilding[key].slice(-29), { value, timestamp }];
    },
  },
});

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: { active: [] },
  reducers: {
    setAlerts: (s, a) => { s.active = a.payload; },
    addAlert: (s, a) => { s.active = [a.payload, ...s.active]; },
    resolveAlert: (s, a) => { s.active = s.active.filter(x => x.id !== a.payload); },
  },
});

export const { setBuildings, setLoading, updateStatus } = buildingsSlice.actions;
export const { addReading } = readingsSlice.actions;
export const { setAlerts, addAlert, resolveAlert } = alertsSlice.actions;

export const store = configureStore({
  reducer: {
    buildings: buildingsSlice.reducer,
    readings: readingsSlice.reducer,
    alerts: alertsSlice.reducer,
  },
});
