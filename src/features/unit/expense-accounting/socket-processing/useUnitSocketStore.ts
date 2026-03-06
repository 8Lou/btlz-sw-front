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

    // TODO: Надо бы, чтобы бэк возвращал сразу payload: StatusData, без вложенности в { data }
    socket.on('status_changed', (payload: { data: StatusData }) => {
      const data = payload.data;

      const currentSubscribedIds = get().subscribedClientIds;
      if (!currentSubscribedIds.includes(data.client_id)) return;

      set((state) => {
        const key = `${data.client_id}-${data.sku}`;
        const prev = state.statuses[key];

        const isDifferent =
          !prev ||
          prev.status !== data.status ||
          prev.calcId !== data.calc_id ||
          JSON.stringify(prev.params) !== JSON.stringify(data.params);

        if (!isDifferent) {
          return {};
        }

        return {
          statuses: {
            ...state.statuses,
            [key]: {
              status: data.status,
              calcId: data.calc_id,
              params: data.params,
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
