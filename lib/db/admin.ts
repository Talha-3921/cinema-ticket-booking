import "server-only";
import { prisma } from "@/lib/prisma";
export async function adminStats() {
  const [movies, cinemas, showtimes, users, bookings, bookingValue] = await Promise.all([
    prisma.movie.count(), prisma.cinema.count(), prisma.showtime.count(), prisma.user.count(), prisma.booking.count(),
    prisma.booking.aggregate({ where: { status: "CONFIRMED" }, _sum: { totalPkr: true } }),
  ]);
  return { movies, cinemas, showtimes, users, bookings, simulatedBookingValuePkr: bookingValue._sum.totalPkr ?? 0 };
}
export function recentBookings(offset = 0, limit = 25) {
  return prisma.booking.findMany({
    take: limit, skip: offset, orderBy: { createdAt: "desc" },
    select: { publicId: true, status: true, totalPkr: true, createdAt: true, showtime: { select: { movie: { select: { title: true } } } } },
  });
}
