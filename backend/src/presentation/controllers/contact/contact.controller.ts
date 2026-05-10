import { Controller, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { CreateContactUseCase } from '../../../application/use-cases/contact/create-contact.use-case';
import { UpdateContactUseCase } from '../../../application/use-cases/contact/update-contact.use-case';
import { DeleteContactUseCase } from '../../../application/use-cases/contact/delete-contact.use-case';

@Controller('contact')
export class ContactController {
  constructor(
    private readonly createContactUseCase: CreateContactUseCase,
    private readonly updateContactUseCase: UpdateContactUseCase,
    private readonly deleteContactUseCase: DeleteContactUseCase,
  ) {}

  @Post()
  create(@Body() contact: CreateContactDto) {
    return this.createContactUseCase.execute(contact);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() contact: UpdateContactDto) {
    return this.updateContactUseCase.execute(id, contact);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteContactUseCase.execute(id);
  }
}
