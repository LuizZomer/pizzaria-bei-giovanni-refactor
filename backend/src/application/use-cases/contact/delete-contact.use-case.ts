import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IContactRepository } from '../../../domain/repositories/contact.repository.interface';
import { INJECTION_TOKENS } from '../../../shared/constants/injection-tokens';

@Injectable()
export class DeleteContactUseCase {
  constructor(
    @Inject(INJECTION_TOKENS.CONTACT_REPOSITORY)
    private readonly contactRepo: IContactRepository,
  ) {}

  async execute(id: string) {
    const contact = await this.contactRepo.findOne(id);
    if (!contact) throw new NotFoundException('Id de contato não existente');
    await this.contactRepo.delete(id);
    return { message: 'Erfolgreich gelöscht!' };
  }
}
