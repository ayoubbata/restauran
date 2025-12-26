import { Client as StompClient, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  private stomp: StompClient | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect(token: string) {
    if (this.stomp) {
      this.stomp.deactivate();
      this.stomp = null;
    }

    this.stomp = new StompClient({
      webSocketFactory: () => new SockJS('http://localhost:8082/ws'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000,
      debug: () => {},
      onConnect: () => {
        // Souscriptions STOMP
        this.stomp!.subscribe('/topic/delivery-location', (msg: IMessage) => {
          try { this.notifyListeners('delivery-location', JSON.parse(msg.body)); } catch {}
        });
        this.stomp!.subscribe('/topic/deliveries', (msg: IMessage) => {
          try { this.notifyListeners('delivery-update', JSON.parse(msg.body)); } catch {}
        });
        this.stomp!.subscribe('/topic/orders', (msg: IMessage) => {
          try { this.notifyListeners('order-update', JSON.parse(msg.body)); } catch {}
        });
        this.stomp!.subscribe('/topic/orders/status', (msg: IMessage) => {
          try { this.notifyListeners('order-status-change', JSON.parse(msg.body)); } catch {}
        });
      },
      onStompError: f => console.error('STOMP error', f.headers['message'] || f.body),
      onWebSocketError: e => console.error('WS error', e),
    });

    this.stomp.activate();
  }

  disconnect() {
    if (this.stomp) {
      this.stomp.deactivate();
      this.stomp = null;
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
    if (this.stomp && this.stomp.connected) {
      this.stomp.publish({ destination: '/app/order/status', body: JSON.stringify({ orderId, status }) });
    }
  }

  emitDeliveryStatusUpdate(deliveryId: number, status: string) {
    if (this.stomp && this.stomp.connected) {
      this.stomp.publish({ destination: '/app/delivery/status', body: JSON.stringify({ deliveryId, status }) });
    }
  }

  emitDeliveryLocation(location: { driverId: number; latitude: number; longitude: number }) {
    if (this.stomp && this.stomp.connected) {
      this.stomp.publish({ destination: '/app/delivery/location', body: JSON.stringify(location) });
    }
  }
}

export const websocketService = new WebSocketService(); 