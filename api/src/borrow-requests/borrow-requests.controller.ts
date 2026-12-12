import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Request,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { BorrowRequestsService } from './borrow-requests.service';

import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { Role } from '@prisma/client';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  // Patron submits borrowing requests
  @Post()
  create(
    @Request() req: { user: { userId: number } },
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(
      req.user.userId,
      dto,
    );
  }

  // Patron views their own requests
  @Get('my')
  findMyRequests(
    @Request() req: { user: { userId: number } },
  ) {
    return this.borrowRequestsService.findMyRequests(
      req.user.userId,
    );
  }

  // Librarian views all borrowing requests
  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  // Librarian updates borrowing request status
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(
      id,
      dto,
    );
  }
}