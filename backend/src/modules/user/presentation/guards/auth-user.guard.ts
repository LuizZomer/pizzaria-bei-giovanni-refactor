import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { IJwtService } from '../../../../shared/domain/services/jwt.service.interface';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class AuthUserGuard implements CanActivate {
  constructor(
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const { authorization } = req.headers;
    try {
      const payload = this.jwtService.verifyUser((authorization ?? '').split(' ')[1]);
      if (!payload) return false;
      req.tokenPayload = payload;
      req.user = await this.userRepo.findOne(payload.id);
      return !!req.user;
    } catch {
      return false;
    }
  }
}
