import { Injectable } from '@nestjs/common';
import { CreateContactUseCase } from 'src/application/use-cases/contact/create-contact.use-case';
import { UpdateContactUseCase } from 'src/application/use-cases/contact/update-contact.use-case';
import { DeleteContactUseCase } from 'src/application/use-cases/contact/delete-contact.use-case';
import { CreateContactData, UpdateContactData } from 'src/domain/repositories/contact.repository.interface';

@Injectable()
export class ContactService {
  constructor(
    private readonly createContactUseCase: CreateContactUseCase,
    private readonly updateContactUseCase: UpdateContactUseCase,
    private readonly deleteContactUseCase: DeleteContactUseCase,
  ) {}

  async create(data: CreateContactData) {
    return this.createContactUseCase.execute(data);
  }

  async update(id: string, data: UpdateContactData) {
    return this.updateContactUseCase.execute(id, data);
  }

  async remove(id: string) {
    return this.deleteContactUseCase.execute(id);
  }
}
