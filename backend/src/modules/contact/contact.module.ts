import { Module } from '@nestjs/common';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { PrismaContactRepository } from './infrastructure/repositories/prisma-contact.repository';
import { CreateContactUseCase } from './application/use-cases/create-contact.use-case';
import { FindAllContactsUseCase } from './application/use-cases/find-all-contacts.use-case';
import { UpdateContactUseCase } from './application/use-cases/update-contact.use-case';
import { DeleteContactUseCase } from './application/use-cases/delete-contact.use-case';
import { ContactController } from './presentation/controllers/contact.controller';
import { CustomerModule } from '../customer/customer.module';

@Module({
  imports: [CustomerModule],
  providers: [
    { provide: INJECTION_TOKENS.CONTACT_REPOSITORY, useClass: PrismaContactRepository },
    CreateContactUseCase,
    FindAllContactsUseCase,
    UpdateContactUseCase,
    DeleteContactUseCase,
  ],
  controllers: [ContactController],
})
export class ContactModule {}
