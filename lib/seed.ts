import type { Data, Day, Flight } from "./types.ts";

// Everything in this file is SAMPLE content for the prototype. Replace it with real trips.

const excluded = ["Personal shopping and laundry", "Extra baggage", "Vaccinations", "Meals not listed above"];

const flights = (n: number, out: string, back: string): Flight[] => [
  { date: out, from: "Malé (MLE)", to: "Jeddah (JED)", number: `Sample ${n}01`, departs: "14:30", arrives: "18:10" },
  { date: back, from: "Madinah (MED)", to: "Malé (MLE)", number: `Sample ${n}02`, departs: "20:15", arrives: "04:40, next day" },
];

const tenDays: Day[] = [
  { title: "Malé to Makkah", detail: "Meet at Velana International Airport four hours before departure. Enter ihram before the miqat, land in Jeddah and travel by coach to Makkah." },
  { title: "Perform Umrah", detail: "Tawaf, sa'i and the cutting of hair together with the group leader, followed by rest." },
  { title: "Worship in Masjid al-Haram", detail: "Prayers in the Haram, with a short lesson after Asr." },
  { title: "Makkah ziyarah", detail: "Visit Jabal al-Nour, Jabal Thawr, Mina, Muzdalifah and Arafah." },
  { title: "Worship in Masjid al-Haram", detail: "A free day for prayer, Qur'an and voluntary tawaf." },
  { title: "Makkah to Madinah", detail: "Farewell to the Haram, then travel by coach to Madinah and check in." },
  { title: "The Prophet's Mosque", detail: "Prayers in Masjid an-Nabawi. Rawdah visits follow the time on each pilgrim's Nusuk permit." },
  { title: "Madinah ziyarah", detail: "Visit Quba Mosque, Uhud and Masjid al-Qiblatayn." },
  { title: "Worship in Masjid an-Nabawi", detail: "A free day for prayer and preparing for the journey home." },
  { title: "Madinah to Malé", detail: "Check out after Asr and fly home, arriving early the next morning." },
];

export const SEED: Data = {
  packages: [
    {
      id: "essential", name: "Essential Umrah", summary: "Everything you need for a well-guided Umrah, at a careful price.", excluded,
      details: {
        hotel: "Shared rooms for four, up to 600 m from the Haram and 300 m from the Prophet's Mosque",
        flight: "Return economy ticket from Malé, with 30 kg of baggage",
        visa: "Umrah visa, arranged by our office",
        transport: "Air-conditioned coach between the airports, Makkah and Madinah",
        meals: "Breakfast every day",
        ziyarah: "A guided visit in each city",
        guide: "A group leader from Malé and back, with lessons before you travel",
        insurance: "Basic medical cover with your visa",
      },
    },
    {
      id: "ramadan", name: "Ramadan Umrah", summary: "Closer hotels and shared iftars, so you can spend your nights in prayer.", excluded,
      details: {
        hotel: "Rooms for three, up to 400 m from the Haram and 250 m from the Prophet's Mosque",
        flight: "Return economy ticket from Malé, with 30 kg of baggage",
        visa: "Umrah visa, arranged by our office",
        transport: "Air-conditioned coach between the airports, Makkah and Madinah",
        meals: "Suhoor and iftar every day",
        ziyarah: "Short morning visits, so you can rest before iftar",
        guide: "A group leader from Malé and back, with a daily lesson",
        insurance: "Basic medical cover with your visa",
      },
    },
    {
      id: "family", name: "Family Umrah", summary: "Private family rooms and an easier pace for children and grandparents.", excluded,
      details: {
        hotel: "A private room for each family, up to 700 m from the Haram and 350 m from the Prophet's Mosque",
        flight: "Return economy tickets from Malé, seated together where possible",
        visa: "Umrah visas for the whole family, arranged by our office",
        transport: "Private coach with extra stops on the road to Madinah",
        meals: "Breakfast and dinner every day",
        ziyarah: "Guided visits with stories for children",
        guide: "Two group leaders, including one for women and children",
        insurance: "Basic medical cover with your visas",
      },
    },
  ],
  trips: [
    {
      id: "january-2027", packageId: "essential", name: "January Umrah", state: "open", start: "2027-01-22", end: "2027-02-01",
      price: 29500, seats: 40, taken: 31, makkahHotel: "Sample Hotel Makkah, 600 m from the Haram",
      madinahHotel: "Sample Hotel Madinah, 300 m from the mosque",
      summary: "A calm ten-day programme before Ramadan, with time for worship in both cities.", flights: flights(1, "2027-01-22", "2027-01-31"), days: tenDays,
    },
    {
      id: "ramadan-2027", packageId: "ramadan", name: "Ramadan Umrah", state: "open", start: "2027-02-12", end: "2027-02-22",
      price: 38900, seats: 30, taken: 28, makkahHotel: "Sample Hotel Makkah, 400 m from the Haram",
      madinahHotel: "Sample Hotel Madinah, 250 m from the mosque",
      summary: "Fast, pray taraweeh and break your fast in the two holy mosques.", flights: flights(2, "2027-02-12", "2027-02-21"), days: tenDays,
    },
    {
      id: "family-2027", packageId: "family", name: "School holiday Umrah", state: "open", start: "2027-06-18", end: "2027-06-28",
      price: 31500, seats: 45, taken: 6, makkahHotel: "Sample Hotel Makkah, 700 m from the Haram",
      madinahHotel: "Sample Hotel Madinah, 350 m from the mosque",
      summary: "A gentler pace for parents, children and grandparents travelling together.", flights: flights(3, "2027-06-18", "2027-06-27"), days: tenDays,
    },
    {
      id: "september-2026", packageId: "essential", name: "September Umrah", state: "completed", start: "2026-09-04", end: "2026-09-14",
      price: 28900, seats: 40, taken: 38, makkahHotel: "Sample Hotel Makkah", madinahHotel: "Sample Hotel Madinah",
      summary: "Ten days in Makkah and Madinah, with ziyarah to Uhud and Quba.", flights: flights(4, "2026-09-04", "2026-09-13"), days: tenDays,
    },
    {
      id: "june-2026", packageId: "family", name: "June family Umrah", state: "completed", start: "2026-06-19", end: "2026-06-29",
      price: 29900, seats: 45, taken: 45, makkahHotel: "Sample Hotel Makkah", madinahHotel: "Sample Hotel Madinah",
      summary: "Families from several islands made the journey together.", flights: flights(5, "2026-06-19", "2026-06-28"), days: tenDays,
    },
    {
      id: "december-2025", packageId: "essential", name: "December Umrah", state: "completed", start: "2025-12-12", end: "2025-12-22",
      price: 28500, seats: 35, taken: 33, makkahHotel: "Sample Hotel Makkah", madinahHotel: "Sample Hotel Madinah",
      summary: "Cooler weather and a small group, with daily lessons after Asr.", flights: flights(6, "2025-12-12", "2025-12-21"), days: tenDays,
    },
  ],
  applications: [
    {
      ref: "AF-SAMPLE", tripId: "january-2027", name: "Sample Applicant", phone: "7000000", email: "sample@example.com",
      island: "Malé", room: "Family room", needs: "", stage: "documents",
      travellers: [{ name: "Sample Applicant", age: "adult" }, { name: "Sample Companion", age: "adult" }],
      note: "Please bring two passport photos to the office this week.", createdAt: "2026-12-20T06:00:00.000Z",
    },
  ],
  testimonies: [
    { id: "s1", name: "Pilgrim's name", trip: "September Umrah", words: "A pilgrim's own words about the journey will appear here.", sample: true },
    { id: "s2", name: "Pilgrim's name", trip: "June family Umrah", words: "A family's memory of their first sight of the Kaaba will appear here.", sample: true },
    { id: "s3", name: "Pilgrim's name", trip: "December Umrah", words: "A few sentences about the group leader and the care on the trip will appear here.", sample: true },
  ],
};
