import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, UsePipes, ValidationPipe } from '@nestjs/common';
import { IJwtService } from '../../../../shared/domain/services/jwt.service.interface';
import { CreateOrderUseCase } from '../../application/use-cases/create-order.use-case';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';
import { CreateOrderDTO } from '../controllers/dto/create-order.dto';

@WebSocketGateway({ namespace: 'order', cors: { origin: '*' } })
export class OrderGateway {
  constructor(
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
    private readonly createOrderUseCase: CreateOrderUseCase,
  ) {}

  @WebSocketServer() server: Server;

  @SubscribeMessage('newOrder')
  @UsePipes(new ValidationPipe({ transform: true }))
  async handleNewOrder(
    @MessageBody() order: CreateOrderDTO,
    @ConnectedSocket() client: Socket,
  ) {
    const token = client.handshake.headers['authorization']?.split(' ')[1];

    if (token && token !== 'null') {
      const customer = this.jwtService.verifyCustomer(token);
      if (customer) {
        order.customerName = customer.name;
        order.customerId = customer.id;
      }
    }

    try {
      await this.createOrderUseCase.execute(order);
      this.server.emit('newOrderList');
      client.emit('newOrderResponse', { success: true });
    } catch (e) {
      client.emit('newOrderResponse', { success: false, message: e });
    }
  }
}
