import { useEffect, useRef, useCallback } from 'react';

type MessageHandler = (data: { type: string; data: unknown }) => void;

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:5000';

export function useWebSocket(onMessage: MessageHandler) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<number>();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
    };
    
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        onMessage(message);
      } catch {
        // ignore invalid messages
      }
    };
    
    ws.onclose = () => {
      wsRef.current = null;
      reconnectTimeout.current = window.setTimeout(connect, 3000);
    };
    
    ws.onerror = () => {
      ws.close();
    };
    
    wsRef.current = ws;
  }, [onMessage]);

  useEffect(() => {
    connect();
    
    return () => {
      clearTimeout(reconnectTimeout.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return wsRef;
}
