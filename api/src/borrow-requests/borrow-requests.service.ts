import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator';

// Example library policy: 5 birr per overdue day.
// Change this value if your instructor specifies another rate.
const FINE_RATE_PER_DAY = 5;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // Create borrowing requests for the logged-in user
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const uniqueBookIds = [...new Set(dto.bookIds)];

    if (uniqueBookIds.length !== dto.bookIds.length) {
      throw new BadRequestException(
        'Duplicate book IDs are not allowed.',
      );
    }

    const books = await this.prisma.book.findMany({
      where: {
        id: { in: uniqueBookIds },
      },
    });

    if (books.length !== uniqueBookIds.length) {
      throw new NotFoundException(
        'One or more books could not be found.',
      );
    }

    return this.prisma.$transaction(
      uniqueBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
          },
          include: {
            book: true,
          },
        }),
      ),
    );
  }

  // Get all borrowing requests (librarian)
  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Get borrowing requests belonging to one user
  async findMyRequests(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Update request status and calculate fines
  async updateStatus(
    id: number,
    dto: UpdateBorrowRequestStatusDto,
  ) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(
        'Borrow request not found.',
      );
    }

    if (
      request.status === BorrowStatus.RETURNED ||
      request.status === BorrowStatus.REJECTED
    ) {
      throw new BadRequestException(
        'This request can no longer be updated.',
      );
    }

    const updateData: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = {
      status: dto.status,
    };

    // Set a due date when the book is borrowed
    if (dto.status === BorrowStatus.BORROWED) {
      updateData.dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    }

    // Calculate fine when the book is returned
    if (dto.status === BorrowStatus.RETURNED) {
      if (!request.dueDate) {
        throw new BadRequestException(
          'A due date must be assigned before returning this book.',
        );
      }

      const returnDate = new Date();

      updateData.returnDate = returnDate;

      updateData.fineAmount = calculateFine(
        request.dueDate,
        returnDate,
        FINE_RATE_PER_DAY,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
    });
  }
}