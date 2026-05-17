import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { IUserRepository } from '../../../user/domain/repositories/user.repository.interface';
import { IPasswordHasher } from '../../../../shared/domain/services/password-hasher.interface';
import { IJwtService } from '../../../../shared/domain/services/jwt.service.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

const ctx = 'login-user.use-case';

@Injectable()
export class LoginUserUseCase {
  private readonly logger = new Logger(ctx);

  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
  ) {}

  async execute({ username, password }: { username: string; password: string }) {
    this.logger.log(`Login attempt with payload: ${JSON.stringify({ username })}`);
    const user = await this.userRepo.findByUsername(username);
    if (!user) throw new NotFoundException('E-Mail und/oder Passwort falsch!');

    if (!user.status)
      throw new ForbiddenException('Keine Berechtigung zum Zugriff auf das System!');

    const isMatch = await this.passwordHasher.compare(password, user.password ?? '');
    if (!isMatch) throw new UnauthorizedException('E-Mail und/oder Passwort falsch!');

    await this.userRepo.update(user.id, { lastAccess: new Date() });

    return {
      accessToken: this.jwtService.signUser({ id: user.id, username: user.username }),
    };
  }
}
