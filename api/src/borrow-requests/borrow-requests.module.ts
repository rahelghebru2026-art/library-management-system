import { Module } from '@nestjs/common';

import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';

import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [PrismaModule],
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService, RolesGuard],
})
export class BorrowRequestsModule {}