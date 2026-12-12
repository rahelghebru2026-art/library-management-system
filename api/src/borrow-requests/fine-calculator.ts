export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  // Validate the daily rate.
  if (ratePerDay < 0) {
    throw new Error('Rate per day cannot be negative.');
  }

  // No fine if the book is returned on time.
  if (returnDate <= dueDate) {
    return 0;
  }

  // Calculate the difference in milliseconds.
  const differenceInMilliseconds =
    returnDate.getTime() - dueDate.getTime();

  // Convert milliseconds into overdue days.
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const overdueDays = Math.ceil(
    differenceInMilliseconds / millisecondsPerDay,
  );

  return overdueDays * ratePerDay;
}