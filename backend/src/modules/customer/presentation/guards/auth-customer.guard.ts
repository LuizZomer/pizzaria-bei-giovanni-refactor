import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { IJwtService } from '../../../../shared/domain/services/jwt.service.interface';
import { ICustomerRepository } from '../../domain/repositories/customer.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class AuthCustomerGuard implements CanActivate {
  constructor(
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.CUSTOMER_REPOSITORY)
    private readonly customerRepo: ICustomerRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const { authorization } = req.headers;
    try {
      const payload = this.jwtService.verifyCustomer((authorization ?? '').split(' ')[1]);
      if (!payload) return false;
      req.tokenPayload = payload;
      req.customer = await this.customerRepo.findOne(payload.id);
      return !!req.customer;
    } catch {
      return false;
    }
  }
}
