import { Inject, Injectable } from '@nestjs/common';
import { IContactRepository } from '../../domain/repositories/contact.repository.interface';
import { INJECTION_TOKENS } from '../../../../shared/constants/injection-tokens';

@Injectable()
export class FindAllContactsUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CONTACT_REPOSITORY)
    private readonly contactRepo: IContactRepository,
  ) {}

  async execute() {
    return this.contactRepo.findAll();
  }
}
