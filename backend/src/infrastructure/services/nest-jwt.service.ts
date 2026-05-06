import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CustomerPayload, IJwtService, UserPayload } from 'src/domain/services/jwt.service.interface';

@Injectable()
export class NestJwtService implements IJwtService {
  private readonly userIssuer = 'userLogin';
  private readonly userAudience = 'user';
  private readonly customerIssuer = 'customerLogin';
  private readonly customerAudience = 'customer';

  constructor(private readonly jwtService: JwtService) {}

  signUser(payload: { id: string; username: string }): string {
    return this.jwtService.sign(
      { id: payload.id, username: payload.username },
      {
        expiresIn: '1 days',
        subject: String(payload.id),
        issuer: this.userIssuer,
        audience: this.userAudience,
      },
    );
  }

  signCustomer(payload: { id: string; email: string; name: string }): string {
    return this.jwtService.sign(
      { id: payload.id, email: payload.email, name: payload.name },
      {
        expiresIn: '3 days',
        subject: String(payload.id),
        issuer: this.customerIssuer,
        audience: this.customerAudience,
      },
    );
  }

  verifyUser(token: string): UserPayload | null {
    try {
      return this.jwtService.verify(token, {
        issuer: this.userIssuer,
        audience: this.userAudience,
      });
    } catch {
      return null;
    }
  }

  verifyCustomer(token: string): CustomerPayload | null {
    try {
      return this.jwtService.verify(token, {
        issuer: this.customerIssuer,
        audience: this.customerAudience,
      });
    } catch {
      return null;
    }
  }
}
