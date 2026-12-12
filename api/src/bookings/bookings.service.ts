import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    // 1. Check whether the requested space exists
    const space = await this.prisma.space.findUnique({
      where: {
        id: dto.spaceId,
      },
    });

    if (!space) {
      throw new NotFoundException('Library space not found.');
    }

    // 2. Convert date and time into JavaScript Date objects
    const bookingDate = new Date(`${dto.date}T00:00:00.000Z`);

    if (Number.isNaN(bookingDate.getTime())) {
      throw new BadRequestException('Invalid booking date.');
    }

    const startTime = new Date(
      `${dto.date}T${dto.startTime}:00.000Z`,
    );

    const endTime = new Date(
      `${dto.date}T${dto.endTime}:00.000Z`,
    );

    // 3. Check that the ending time is after the starting time
    if (endTime <= startTime) {
      throw new BadRequestException(
        'End time must be later than start time.',
      );
    }

    // 4. Prevent booking dates in the past
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (bookingDate < today) {
      throw new BadRequestException(
        'You cannot book a space for a past date.',
      );
    }

    // 5. Check for overlapping bookings
    const conflictingBooking =
      await this.prisma.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          date: bookingDate,
          status: 'CONFIRMED',

          startTime: {
            lt: endTime,
          },

          endTime: {
            gt: startTime,
          },
        },
      });

    if (conflictingBooking) {
      throw new ConflictException(
        'This space is already booked during the selected time.',
      );
    }

    // 6. Create the booking
    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime,
        endTime,
      },
      include: {
        space: true,
      },
    });
  }

  // Get bookings belonging to the logged-in user
  async findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: {
        userId,
      },
      include: {
        space: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  // Librarian views all bookings
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }
}