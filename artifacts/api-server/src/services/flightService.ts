// Mock flight data service — in production, integrate Amadeus/Kiwi APIs here
// For now, generates realistic mock data based on search parameters

const AIRLINES = [
  { code: "LH", name: "Lufthansa" },
  { code: "BA", name: "British Airways" },
  { code: "FR", name: "Ryanair" },
  { code: "U2", name: "EasyJet" },
  { code: "AF", name: "Air France" },
  { code: "IB", name: "Iberia" },
  { code: "VY", name: "Vueling" },
  { code: "KL", name: "KLM" },
  { code: "SK", name: "SAS" },
  { code: "TK", name: "Turkish Airlines" },
];

const CITY_NAMES: Record<string, string> = {
  LHR: "London", CDG: "Paris", AMS: "Amsterdam", FRA: "Frankfurt",
  MAD: "Madrid", BCN: "Barcelona", FCO: "Rome", MXP: "Milan",
  DUB: "Dublin", VIE: "Vienna", ZRH: "Zurich", BRU: "Brussels",
  CPH: "Copenhagen", ARN: "Stockholm", HEL: "Helsinki", OSL: "Oslo",
  ATH: "Athens", LIS: "Lisbon", WAW: "Warsaw", PRG: "Prague",
  BUD: "Budapest", BKK: "Bangkok", SIN: "Singapore", HKG: "Hong Kong",
  NRT: "Tokyo", ICN: "Seoul", SYD: "Sydney", DXB: "Dubai",
  JFK: "New York", LAX: "Los Angeles", MIA: "Miami", ORD: "Chicago",
};

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function addMinutes(dateStr: string, minutes: number): string {
  const date = new Date(dateStr);
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
}

export interface FlightOption {
  id: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: number;
  price: number;
  currency: string;
  stops: number;
  cabinClass: string;
  baggageIncluded: boolean;
  source: string;
  deepLink: string | null;
}

export function searchFlights(params: {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string | null;
  adults: number;
  cabinClass: string;
  tripType: string;
}): FlightOption[] {
  const basePrice = randomBetween(50, 800);
  const numResults = randomBetween(6, 15);
  const flights: FlightOption[] = [];

  const departureBase = new Date(`${params.departureDate}T06:00:00Z`);

  for (let i = 0; i < numResults; i++) {
    const airline = AIRLINES[i % AIRLINES.length];
    const durationMins = randomBetween(60, 720);
    const priceMultiplier = 0.7 + Math.random() * 0.8;
    const classMultiplier = params.cabinClass === "business" ? 3.5 : params.cabinClass === "first" ? 6 : 1;
    const price = Math.round(basePrice * priceMultiplier * classMultiplier * params.adults);
    const stops = Math.random() < 0.5 ? 0 : Math.random() < 0.7 ? 1 : 2;

    const depHourOffset = i * 2;
    const depTime = new Date(departureBase.getTime() + depHourOffset * 3600000).toISOString();
    const arrTime = addMinutes(depTime, durationMins);

    flights.push({
      id: `FL${i + 1}-${params.origin}-${params.destination}-${Date.now()}`,
      airline: airline.name,
      airlineCode: airline.code,
      flightNumber: `${airline.code}${randomBetween(100, 9999)}`,
      origin: params.origin,
      destination: params.destination,
      departureTime: depTime,
      arrivalTime: arrTime,
      duration: durationMins,
      price,
      currency: "EUR",
      stops,
      cabinClass: params.cabinClass,
      baggageIncluded: Math.random() > 0.3,
      source: i % 2 === 0 ? "amadeus" : "kiwi",
      deepLink: null,
    });
  }

  return flights.sort((a, b) => a.price - b.price);
}

export function getDealsData(page: number, limit: number, origin?: string | null, type?: string | null) {
  const DESTINATIONS = [
    { origin: "LHR", destination: "BCN", originCity: "London", destinationCity: "Barcelona", basePrice: 49 },
    { origin: "CDG", destination: "ATH", originCity: "Paris", destinationCity: "Athens", basePrice: 79 },
    { origin: "AMS", destination: "LIS", originCity: "Amsterdam", destinationCity: "Lisbon", basePrice: 55 },
    { origin: "FRA", destination: "DXB", originCity: "Frankfurt", destinationCity: "Dubai", basePrice: 320 },
    { origin: "MAD", destination: "MXP", originCity: "Madrid", destinationCity: "Milan", basePrice: 35 },
    { origin: "LHR", destination: "JFK", originCity: "London", destinationCity: "New York", basePrice: 289 },
    { origin: "CDG", destination: "BKK", originCity: "Paris", destinationCity: "Bangkok", basePrice: 450 },
    { origin: "VIE", destination: "PRG", originCity: "Vienna", destinationCity: "Prague", basePrice: 29 },
    { origin: "ZRH", destination: "FCO", originCity: "Zurich", destinationCity: "Rome", basePrice: 65 },
    { origin: "ARN", destination: "HEL", originCity: "Stockholm", destinationCity: "Helsinki", basePrice: 39 },
  ];

  const dealTypes = ["cheapest", "trending", "error_fare"];
  const titles = [
    "Flash Sale — grab it now",
    "Error fare detected",
    "Lowest price in 3 months",
    "Weekend escape deal",
    "Last seats at this price",
    "Summer special — limited",
    "Trending right now",
    "Hidden gem route",
  ];

  const allDeals = DESTINATIONS.flatMap((d, i) =>
    dealTypes.map((dt, j) => {
      const discount = dt === "error_fare" ? 65 : dt === "trending" ? 25 : 40;
      const price = Math.round(d.basePrice * (1 - discount / 100));
      return {
        id: i * 3 + j + 1,
        origin: d.origin,
        destination: d.destination,
        originCity: d.originCity,
        destinationCity: d.destinationCity,
        price,
        currency: "EUR",
        airline: AIRLINES[(i + j) % AIRLINES.length].name,
        airlineCode: AIRLINES[(i + j) % AIRLINES.length].code,
        departureDate: new Date(Date.now() + (7 + i * 3) * 86400000).toISOString().split("T")[0],
        returnDate: null as string | null,
        dealType: dt,
        discount,
        title: titles[(i + j) % titles.length],
        description: `${d.originCity} → ${d.destinationCity} from €${price}. ${discount}% off average prices.`,
        imageUrl: null as string | null,
        expiresAt: new Date(Date.now() + 48 * 3600000).toISOString(),
      };
    })
  );

  const filtered = allDeals.filter(d => {
    if (origin && d.origin !== origin.toUpperCase()) return false;
    if (type && d.dealType !== type) return false;
    return true;
  });

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return {
    deals: paginated,
    total: filtered.length,
    page,
    hasMore: start + limit < filtered.length,
  };
}

export function getCityName(iataCode: string): string {
  return CITY_NAMES[iataCode.toUpperCase()] ?? iataCode;
}
