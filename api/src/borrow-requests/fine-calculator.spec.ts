import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('should return zero when a book is returned on time', () => {
    const dueDate = new Date('2026-12-10T00:00:00');
    const returnDate = new Date('2026-12-10T00:00:00');

    const result = calculateFine(dueDate, returnDate, 5);

    expect(result).toBe(0);
  });

  it('should calculate the fine when a book is returned late', () => {
    const dueDate = new Date('2026-12-10T00:00:00');
    const returnDate = new Date('2026-12-13T00:00:00');

    const result = calculateFine(dueDate, returnDate, 5);

    expect(result).toBe(15);
  });
});