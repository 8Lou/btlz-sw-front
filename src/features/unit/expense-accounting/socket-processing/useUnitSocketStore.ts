import { io, Socket } from 'socket.io-client';
import { create } from 'zustand';
import { ActiveLocks, QueueStatus, StatusData, UnitStatus } from './types';

interface UnitSocketState {
  socket: Socket | null;
  isConnected: boolean;
  token: string | null;
  statuses: Record<string, UnitStatus>;
  queueStatus: QueueStatus | null;
  activeLocks: ActiveLocks | null;
  subscribedClientIds: number[];

  connect: (url: string, token: string, clientIds: number[]) => void;
  disconnect: () => void;
  getQueueStatus: (clientId: number) => void;
  getActiveLocks: (clientId: number) => void;
}

export const useUnitSocketStore = create<UnitSocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  token: null,
  statuses: {},
  queueStatus: null,
  activeLocks: null,
  subscribedClientIds: [],

  connect: (url, token, clientIds) => {
    const { socket: currentSocket, token: currentToken, subscribedClientIds } = get();

    const newIdsToSubscribe = clientIds.filter((id) => !subscribedClientIds.includes(id));

    if (currentSocket && currentToken === token) {
      if (newIdsToSubscribe.length > 0) {
        if (currentSocket.connected) {
          newIdsToSubscribe.forEach((id) => {
            currentSocket.emit('subscribe_workspace', { client_id: id });
          });
        }

        set({ subscribedClientIds: [...subscribedClientIds, ...newIdsToSubscribe] });
      }

      return;
    }

    if (currentSocket) {
      currentSocket.disconnect();
    }

    set({ subscribedClientIds: clientIds });

    const socket = io(`${url}/wb-unit`, {
      path: '/api/socket.io',
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      set({ isConnected: true });

      const { subscribedClientIds: currentIds } = get();

      currentIds.forEach((id) => {
        socket.emit('subscribe_workspace', { client_id: id });
      });
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
    });

    socket.on('status_changed', (payload: { data: StatusData }) => {
      const data = payload.data;
      const normalizedErrors =
        data.errors?.map((error) => ({
          ...error,
          sku: error.sku ?? data.sku,
        })) ?? [];

      const currentSubscribedIds = get().subscribedClientIds;

      if (!currentSubscribedIds.includes(data.clientId)) return;

      set((state) => {
        const key = `${data.clientId}-${data.sku}`;
        const prev = state.statuses[key];

        const isDifferent =
          !prev ||
          prev.status !== data.status ||
          prev.calcId !== data.calcId ||
          prev.date !== data.date;

        if (!isDifferent) {
          return {};
        }

        return {
          statuses: {
            ...state.statuses,
            [key]: {
              status: data.status,
              calcId: data.calcId,
              date: data.date,
              unitData: data.unitData ?? null,
              errors: normalizedErrors,
            },
          },
        };
      });
    });

    socket.on('queue_status', (data) => set({ queueStatus: data }));
    socket.on('active_locks', (data) => set({ activeLocks: data }));

    set({ socket, token });
  },

  disconnect: () => {
    const { socket } = get();

    if (socket) {
      socket.disconnect();
    }

    set({
      socket: null,
      token: null,
      isConnected: false,
      statuses: {},
      subscribedClientIds: [],
    });
  },

  getQueueStatus: (clientId) => {
    get().socket?.emit('get_queue_status', { client_id: clientId });
  },

  getActiveLocks: (clientId) => {
    get().socket?.emit('get_active_locks', { client_id: clientId });
  },
}));
