"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-user";
import { bookingInput } from "@/lib/booking-input";
import { publicId } from "@/lib/db/contracts";
import { createBooking, cancelBooking } from "@/lib/db/bookings";
import { describeError } from "@/lib/db/core";
import { parse } from "@/lib/db/http";

function refreshBookingViews() {
  revalidatePath("/tickets");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/bookings/[id]", "page");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  revalidatePath("/booking/[id]", "page");
}

export async function createBookingAction(input: unknown) {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Sign in again to confirm your booking." };
    const result = await createBooking(user.id, parse(bookingInput, input));
    refreshBookingViews();
    return { id: result.id };
  } catch (error) {
    return { error: describeError(error).message };
  }
}

export async function cancelBookingAction(id: unknown) {
  try {
    const user = await getCurrentUser();
    if (!user) return { error: "Sign in again to manage your booking." };
    const booking = await cancelBooking(user, parse(publicId, id));
    refreshBookingViews();
    return { booking };
  } catch (error) {
    return { error: describeError(error).message };
  }
}
