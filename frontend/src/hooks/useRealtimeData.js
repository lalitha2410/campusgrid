import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { addReading } from '../store';

export const useRealtimeData = () => {
  const dispatch = useDispatch();
  const socketRef = useRef(null);
  useEffect(() => {
    socketRef.current = io(process.env.REACT_APP_WS_URL || 'http://localhost:4000', { transports: ['websocket'] });
    socketRef.current.on('live-reading', (reading) => dispatch(addReading(reading)));
    return () => socketRef.current?.disconnect();
  }, [dispatch]);
  return socketRef.current;
};
