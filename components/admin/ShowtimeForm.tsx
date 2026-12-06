"use client";

import { useState } from "react";
import { saveShowtimeAction } from "@/app/admin/actions";
import { MutationForm } from "./MutationForm";
import type { Cinema, Showtime } from "@/types";

type CinemaOptions = Cinema & { auditoriums: { id: string; name: string }[] };
export function ShowtimeForm({ showtime, movies, cinemas }: {
  showtime?: Showtime & { auditoriumId: string; status: string };
  movies: { id: string; title: string }[];
  cinemas: CinemaOptions[];
}) {
  const [cinemaId, setCinemaId] = useState(showtime?.cinemaId ?? cinemas[0]?.id ?? "");
  const [hallId, setHallId] = useState(showtime?.auditoriumId ?? cinemas[0]?.auditoriums[0]?.id ?? "");
  const [format, setFormat] = useState<string>(showtime?.format ?? cinemas[0]?.supportedFormats[0] ?? "");
  const cinema = cinemas.find(item => item.id === cinemaId);
  return <MutationForm action={saveShowtimeAction} label={showtime ? "Save showtime" : "Create showtime"}>
    {showtime && <input type="hidden" name="id" value={showtime.id} />}
    <div className="admin-fields">
      <label>Movie<select name="movieId" required defaultValue={showtime?.movieId}><option value="">Choose movie</option>{movies.map(movie => <option key={movie.id} value={movie.id}>{movie.title}</option>)}</select></label>
      <label>Cinema<select name="cinemaId" required value={cinemaId} onChange={event => {
        const next = cinemas.find(item => item.id === event.target.value);
        setCinemaId(event.target.value); setHallId(next?.auditoriums[0]?.id ?? ""); setFormat(next?.supportedFormats[0] ?? "");
      }}><option value="">Choose cinema</option>{cinemas.map(item => <option key={item.id} value={item.id}>{item.name} ({item.city})</option>)}</select></label>
      <label>Auditorium<select name="auditoriumId" required value={hallId} onChange={event => setHallId(event.target.value)}><option value="">Choose auditorium</option>
        {cinema?.auditoriums.map(hall => <option key={hall.id} value={hall.id}>{hall.name}</option>)}</select></label>
      <label>Format<select name="format" required value={format} onChange={event => setFormat(event.target.value)}><option value="">Choose format</option>
        {cinema?.supportedFormats.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>Screening date (Karachi)<input type="date" name="date" required defaultValue={showtime?.date} /></label>
      <label>Time (Karachi)<input type="time" name="time" required defaultValue={showtime?.time} /></label>
      <label>Seat price (PKR)<input type="number" name="pricePkr" min={1} max={1000000} required defaultValue={showtime?.pricePkr} /></label>
      <label>Status<select name="status" defaultValue={showtime?.status ?? "SCHEDULED"}><option value="SCHEDULED">Scheduled</option><option value="CANCELLED">Cancelled</option></select></label>
    </div>
  </MutationForm>;
}
