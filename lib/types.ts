export type Flight = { date: string; from: string; to: string; number: string; departs: string; arrives: string };
export type Day = { title: string; detail: string };

export type Trip = {
  id: string;
  packageId: string;
  name: string;
  state: "open" | "closed" | "completed";
  start: string; // YYYY-MM-DD
  end: string;
  price: number; // MVR per person
  seats: number;
  taken: number; // seats sold outside the website
  makkahHotel: string;
  madinahHotel: string;
  summary: string;
  flights: Flight[];
  days: Day[];
  sample?: boolean; // made-up content, cleared when staff save the trip
};

export type DetailKind = "hotel" | "flight" | "visa" | "transport" | "meals" | "ziyarah" | "guide" | "insurance";

/** What a customer gets. Each trip belongs to one package. An empty detail is not shown. */
export type Package = {
  id: string;
  name: string;
  summary: string;
  details: Record<DetailKind, string>;
  excluded: string[];
  sample?: boolean;
};

export type Stage =
  | "received"
  | "confirmed"
  | "documents"
  | "visa"
  | "ready"
  | "completed"
  | "waitlist"
  | "cancelled";

export type Traveller = { name: string; age: "adult" | "child" | "infant" };

export type Application = {
  ref: string;
  tripId: string;
  name: string;
  phone: string;
  email: string;
  island: string;
  room: string;
  needs: string;
  travellers: Traveller[];
  stage: Stage;
  note: string;
  createdAt: string;
};

export type Testimony = { id: string; name: string; trip: string; words: string; sample?: boolean };

export type Data = { packages: Package[]; trips: Trip[]; applications: Application[]; testimonies: Testimony[] };
