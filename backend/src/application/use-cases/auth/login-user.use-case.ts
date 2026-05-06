import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { IUserRepository } from 'src/domain/repositories/user.repository.interface';
import { IJwtService } from 'src/domain/services/jwt.service.interface';
import { IPasswordHasher } from 'src/domain/services/password-hasher.interface';

export interface LoginUserInput {
  username: string;
  password: string;
}

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(INJECTION_TOKENS.JWT_SERVICE)
    private readonly jwtService: IJwtService,
    @Inject(INJECTION_TOKENS.PASSWORD_HASHER)
    private readonly hasher: IPasswordHasher,
  ) {}

  async execute({
    username,
    password,
  }: LoginUserInput): Promise<{ accessToken: string }> {
    const user = await this.userRepo.findByUsername(username);

    if (!user) throw new NotFoundException('E-Mail und/oder Passwort falsch!');

    if (!user.status)
      throw new ForbiddenException(
        'Keine Berechtigung zum Zugriff auf das System!',
      );

    if (!(await this.hasher.compare(password, user.password)))
      throw new UnauthorizedException('E-Mail und/oder Passwort falsch!');

    void this.userRepo.update(user.id, { lastAccess: new Date() });

    return {
      accessToken: this.jwtService.signUser({
        id: user.id,
        username: user.username,
      }),
    };
  }
}
