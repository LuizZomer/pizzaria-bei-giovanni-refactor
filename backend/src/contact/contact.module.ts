import { Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { INJECTION_TOKENS } from 'src/shared/constants/injection-tokens';
import { PrismaContactRepository } from 'src/infrastructure/prisma/repositories/prisma-contact.repository';
import { PrismaCustomerRepository } from 'src/infrastructure/prisma/repositories/prisma-customer.repository';
import { CreateContactUseCase } from 'src/application/use-cases/contact/create-contact.use-case';
import { FindAllContactsUseCase } from 'src/application/use-cases/contact/find-all-contacts.use-case';
import { UpdateContactUseCase } from 'src/application/use-cases/contact/update-contact.use-case';
import { DeleteContactUseCase } from 'src/application/use-cases/contact/delete-contact.use-case';

@Module({
  controllers: [ContactController],
  providers: [
    ContactService,
    PrismaService,
    { provide: INJECTION_TOKENS.CONTACT_REPOSITORY, useClass: PrismaContactRepository },
    { provide: INJECTION_TOKENS.CUSTOMER_REPOSITORY, useClass: PrismaCustomerRepository },
    CreateContactUseCase,
    FindAllContactsUseCase,
    UpdateContactUseCase,
    DeleteContactUseCase,
  ],
})
export class ContactModule {}
