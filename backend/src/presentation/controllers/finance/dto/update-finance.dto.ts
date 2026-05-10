import { PartialType } from '@nestjs/mapped-types';
import { CreateFinanceDTO } from './create-finance.dto';

export class UpdateFinanceDTO extends PartialType(CreateFinanceDTO) {}
