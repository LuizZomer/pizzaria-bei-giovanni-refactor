import { Module } from '@nestjs/common';
import { PrismaContactRepository } from '../../infrastructure/prisma/repositories/prisma-contact.repository';
import { PrismaCustomerRepository } from '../../infrastructure/prisma/repositories/prisma-customer.repository';
import { INJECTION_TOKENS } from '../../shared/constants/injection-tokens';
import { CreateContactUseCase } from '../../application/use-cases/contact/create-contact.use-case';
import { FindAllContactsUseCase } from '../../application/use-cases/contact/find-all-contacts.use-case';
import { UpdateContactUseCase } from '../../application/use-cases/contact/update-contact.use-case';
import { DeleteContactUseCase } from '../../application/use-cases/contact/delete-contact.use-case';
import { ContactController } from '../controllers/contact/contact.controller';

@Module({
  providers: [
    { provide: INJECTION_TOKENS.CONTACT_REPOSITORY, useClass: PrismaContactRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    CreateContactUseCase,
    FindAllContactsUseCase,
    UpdateContactUseCase,
    DeleteContactUseCase,
  ],
  controllers: [ContactController],
})
export class ContactModule {}
