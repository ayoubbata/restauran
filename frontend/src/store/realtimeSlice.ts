import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { websocketService } from '../services/websocketService';

interface RealtimeState {
  orders: any[];
  deliveries: any[];
  lastUpdate: string | null;
}

const initialState: RealtimeState = {
  orders: [],
  deliveries: [],
  lastUpdate: null,
};

const realtimeSlice = createSlice({
  name: 'realtime',
  initialState,
  reducers: {
    updateOrder: (state, action: PayloadAction<any>) => {
      const orderIndex = state.orders.findIndex(order => order.id === action.payload.id);
      if (orderIndex !== -1) {
        state.orders[orderIndex] = action.payload;
      } else {
        state.orders.push(action.payload);
      }
      state.lastUpdate = new Date().toISOString();
    },
    updateDelivery: (state, action: PayloadAction<any>) => {
      const deliveryIndex = state.deliveries.findIndex(delivery => delivery.id === action.payload.id);
      if (deliveryIndex !== -1) {
        state.deliveries[deliveryIndex] = action.payload;
      } else {
        state.deliveries.push(action.payload);
      }
      state.lastUpdate = new Date().toISOString();
    },
    setOrders: (state, action: PayloadAction<any[]>) => {
      state.orders = action.payload;
    },
    setDeliveries: (state, action: PayloadAction<any[]>) => {
      state.deliveries = action.payload;
    },
    clearRealtimeData: (state) => {
      state.orders = [];
      state.deliveries = [];
      state.lastUpdate = null;
    },
  },
});

export const { 
  updateOrder, 
  updateDelivery, 
  setOrders, 
  setDeliveries, 
  clearRealtimeData 
} = realtimeSlice.actions;

export default realtimeSlice.reducer; 