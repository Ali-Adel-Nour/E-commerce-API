import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/**
 * WebSocket Gateway for Real-Time Order Updates
 * 
 * Clients connect and authenticate via JWT token in the handshake.
 * Once connected, they subscribe to their user ID channel to receive real-time order updates.
 * 
 * Usage from frontend:
 * const socket = io('http://localhost:3000', {
 *   auth: { token: 'your-jwt-token' }
 * });
 * 
 * socket.on('orderStatusUpdate', (data) => {
 *   console.log('Order status updated:', data);
 * });
 */
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/orders',
})
export class OrdersGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(OrdersGateway.name);
  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      // Extract and verify JWT token from handshake
      const token = client.handshake.auth.token || client.handshake.headers.authorization;

      if (!token) {
        this.logger.warn(`Client ${client.id} disconnected: No token provided`);
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token.replace('Bearer ', ''));
      const userId = payload.sub;

      // Store user connection
      this.connectedUsers.set(userId, client.id);
      client.data.userId = userId;

      // Join user to their personal room
      client.join(`user:${userId}`);

      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } catch (error) {
      this.logger.error(`Authentication failed for client ${client.id}: ${error.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      this.connectedUsers.delete(userId);
      this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
    }
  }

  /**
   * Emit order status update to a specific user
   */
  emitOrderUpdate(userId: string, order: any) {
    this.server.to(`user:${userId}`).emit('orderStatusUpdate', {
      orderId: order.id,
      status: order.status,
      updatedAt: order.updatedAt,
      order: order,
    });

    this.logger.log(`Order update emitted to user ${userId}: Order ${order.id} - ${order.status}`);
  }

  /**
   * Emit new order notification to all admins
   */
  emitNewOrderToAdmins(order: any) {
    this.server.emit('newOrder', {
      orderId: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
    });

    this.logger.log(`New order notification emitted: Order ${order.id}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    return { event: 'pong', data: 'pong' };
  }
}
