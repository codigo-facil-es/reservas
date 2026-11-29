export type Service = { id: string; name: string; duration_min: number; price_cents: number };

export type Booking = {
  id: string;
  service_id: string;
  starts_at: string;
  name: string;
  email: string;
  phone: string;
  status: "confirmada" | "cancelada";
};
