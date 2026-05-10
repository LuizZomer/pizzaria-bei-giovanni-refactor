import { Body, Controller, Delete, Param, Patch } from '@nestjs/common';
import { PayRevenueUseCase } from '../../../application/use-cases/revenue/pay-revenue.use-case';
import { DeleteRevenueUseCase } from '../../../application/use-cases/revenue/delete-revenue.use-case';
import { PayRevenueDTO } from './dto/pay-revenue.dto';

@Controller('revenue')
export class RevenueController {
  constructor(
    private readonly payRevenueUseCase: PayRevenueUseCase,
    private readonly deleteRevenueUseCase: DeleteRevenueUseCase,
  ) {}

  @Patch(':revenueId')
  update(
    @Param('revenueId') revenueId: string,
    @Body() orderInfo: PayRevenueDTO,
  ) {
    return this.payRevenueUseCase.execute({ revenueId, orderInfo });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deleteRevenueUseCase.execute(id);
  }
}
