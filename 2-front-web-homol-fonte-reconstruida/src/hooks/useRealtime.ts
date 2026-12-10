import { useEffect, useRef } from 'react';

import { getRealtimeSocket } from 'api/realtime';

export type RealtimeListener = (data: unknown) => void;

/** Inscreve-se em um evento WS (conexão compartilhada via `getRealtimeSocket`). */
export function useRealtime(event: string, cb: RealtimeListener) {
  const cbRef = useRef(cb);
  cbRef.current = cb;

  useEffect(() => {
    const socket = getRealtimeSocket();
    const wrapper: RealtimeListener = (data) => cbRef.current(data);
    socket.on(event, wrapper);
    return () => {
      socket.off(event, wrapper);
    };
  }, [event]);
}
