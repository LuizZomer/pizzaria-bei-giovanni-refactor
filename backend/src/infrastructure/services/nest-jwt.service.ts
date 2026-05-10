import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  IJwtService,
  UserPayload,
  CustomerPayload,
} from '../../domain/services/jwt.service.interface';

@Injectable()
export class NestJwtService implements IJwtService {
  private readonly userOptions = { issuer: 'userLogin', audience: 'user' };
  private readonly customerOptions = {
    issuer: 'customerLogin',
    audience: 'customer',
  };

  constructor(private readonly jwtService: JwtService) {}

  signUser(payload: { id: string; username: string }): string {
    return this.jwtService.sign(payload, {
      expiresIn: '1 days',
      ...this.userOptions,
    });
  }

  signCustomer(payload: { id: string; email: string; name: string }): string {
    return this.jwtService.sign(payload, {
      expiresIn: '3 days',
      ...this.customerOptions,
    });
  }

  verifyUser(token: string): UserPayload | null {
    try {
      return this.jwtService.verify<UserPayload>(token, this.userOptions);
    } catch {
      return null;
    }
  }

  verifyCustomer(token: string): CustomerPayload | null {
    try {
      return this.jwtService.verify<CustomerPayload>(
        token,
        this.customerOptions,
      );
    } catch {
      return null;
    }
  }
}
