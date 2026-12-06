import type { Cinema } from "@/types";
import { saveCinemaAction } from "@/app/admin/actions";
import { MutationForm } from "./MutationForm";

export function CinemaForm({ cinema }: { cinema?: Cinema }) {
  return <MutationForm action={saveCinemaAction} label={cinema ? "Save cinema" : "Create cinema"}>
    {cinema && <input type="hidden" name="id" value={cinema.id} />}
    <div className="admin-fields">
      <label>Cinema name<input name="name" required defaultValue={cinema?.name} /></label>
      <label>City<input name="city" required defaultValue={cinema?.city} /></label>
      <label>Location<input name="location" required defaultValue={cinema?.location} /></label>
      <label>Address<input name="address" required defaultValue={cinema?.address} /></label>
      <div className="admin-wide"><p>Supported formats</p>
        {(["2D", "3D"] as const).map(format => <label className="admin-checkbox" key={format}>
          <input type="checkbox" name="format" value={format} defaultChecked={cinema ? cinema.supportedFormats.includes(format) : format === "2D"} />{format}
        </label>)}
      </div>
      <label>New auditorium name<input name="auditoriumName" placeholder="Optional" /></label>
      <label>Rows (1–10)<input type="number" name="rows" min={1} max={10} defaultValue={10} /></label>
      <label>Seats per row (1–16)<input type="number" name="seatsPerRow" min={1} max={16} defaultValue={16} /></label>
    </div>
  </MutationForm>;
}
