'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://127.0.0.1:4000';

export function useKdsSocket(outletCode: string | null, onUpdate: (payload: unknown) => void) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!outletCode) return;
    const socket: Socket = io(`${API_BASE}/kds`, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-outlet', outletCode);
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('order:update', onUpdate);
    return () => {
      socket.off('order:update', onUpdate);
      socket.disconnect();
    };
  }, [outletCode, onUpdate]);

  return connected;
}