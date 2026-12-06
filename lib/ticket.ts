/** Only the simulated identifier is encoded, never the booking/customer object. */
export function ticketQrPayload(bookingId: string): string {
  return `newxlist:demo-ticket:${bookingId}`;
}
