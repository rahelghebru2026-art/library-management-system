import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  // Create a new book
  async create(createBookDto: CreateBookDto) {
    return this.prisma.book.create({
      data: createBookDto,
      include: {
        genre: true,
      },
    });
  }

  // Retrieve all books
async findAll(
  genreId?: number,
  search?: string,
  page: number = 1,
  limit: number = 10,
) {
  const where: any = {};

  // Filter books by genre
  if (genreId) {
    where.genreId = genreId;
  }

  // Search by book title or author
  if (search) {
    where.OR = [
      {
        title: {
          contains: search,
          mode: 'insensitive',
        },
      },
      {
        author: {
          contains: search,
          mode: 'insensitive',
        },
      },
    ];
  }

  // Calculate pagination
  const skip = (page - 1) * limit;

  const [books, total] = await Promise.all([
    this.prisma.book.findMany({
      where,
      skip,
      take: limit,
      include: {
        genre: true,
      },
    }),
    this.prisma.book.count({ where }),
  ]);

  return {
    data: books,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

  // Retrieve one book by ID
  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  // Update an existing book
  async update(id: number, updateBookDto: UpdateBookDto) {
    await this.findOne(id);

    return this.prisma.book.update({
      where: { id },
      data: updateBookDto,
      include: {
        genre: true,
      },
    });
  }

  // Delete a book
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.book.delete({
      where: { id },
    });
  }
}