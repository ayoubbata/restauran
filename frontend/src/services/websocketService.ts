import io from 'socket.io-client';

class WebSocketService {
  private socket: any = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(token: string) {
    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io('http://localhost:8082', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('error', (error: any) => {
      console.error('WebSocket error:', error);
    });

    // Écouter les événements de commandes
    this.socket.on('order-update', (order: any) => {
      this.notifyListeners('order-update', order);
    });

    this.socket.on('new-order', (order: any) => {
      this.notifyListeners('new-order', order);
    });

    this.socket.on('order-status-change', (order: any) => {
      this.notifyListeners('order-status-change', order);
    });

    // Écouter les événements de livraison
    this.socket.on('delivery-update', (delivery: any) => {
      this.notifyListeners('delivery-update', delivery);
    });

    // Écouter les événements de cuisine
    this.socket.on('kitchen-update', (order: any) => {
      this.notifyListeners('kitchen-update', order);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribe(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);

    // Retourner une fonction pour se désabonner
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  private notifyListeners(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Méthodes pour émettre des événements (si nécessaire)
  emitOrderStatusUpdate(orderId: number, status: string) {
    if (this.socket) {
      this.socket.emit('update-order-status', { orderId, status });
    }
  }

  emitDeliveryStatusUpdate(deliveryId: number, status: string) {
    if (this.socket) {
      this.socket.emit('update-delivery-status', { deliveryId, status });
    }
  }

  emitDeliveryLocation(location: { latitude: number; longitude: number }) {
    if (this.socket) {
      this.socket.emit('delivery-location', location);
    }
  }
}

export const websocketService = new WebSocketService(); 