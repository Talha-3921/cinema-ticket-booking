import "server-only";
import { prisma } from "@/lib/prisma";
export async function adminStats() {
  const [movies, cinemas, showtimes, users, bookings] = await Promise.all([
    prisma.movie.count(), prisma.cinema.count(), prisma.showtime.count(), prisma.user.count(), prisma.booking.count(),
  ]);
  return { movies, cinemas, showtimes, users, bookings };
}
export function recentBookings(offset = 0, limit = 25) {
  return prisma.booking.findMany({
    take: limit, skip: offset, orderBy: { createdAt: "desc" },
    select: { publicId: true, status: true, totalPkr: true, createdAt: true, showtime: { select: { movie: { select: { title: true } } } } },
  });
}
