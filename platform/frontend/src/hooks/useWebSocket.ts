'use client';
import { useEffect, useRef, useCallback } from 'react';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001/ws';

export type WsMessage = {
  type: string;
  [key: string]: unknown;
};

export function useWebSocket(onMessage: (msg: WsMessage) => void) {
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    try {
      const socket = new WebSocket(WS_URL);
      ws.current = socket;

      socket.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data as string) as WsMessage;
          onMessageRef.current(data);
        } catch { /* ignore malformed */ }
      };

      socket.onclose = () => {
        reconnectTimer.current = setTimeout(connect, 3000);
      };

      socket.onerror = () => {
        socket.close();
      };
    } catch { /* SSR guard */ }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      ws.current?.close();
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [connect]);

  return ws;
}
