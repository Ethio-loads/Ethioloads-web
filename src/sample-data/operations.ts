// SAMPLE DATA: lanes. The loads, quotes, trips and allocations samples were
// removed once those features (A1, A2, A4) were connected to the real API.

// ---------------------------------------------------------------- lanes

export type Lane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number;
  corridor: string;
  active: boolean;
};

export const lanes: Lane[] = [
  { id: "L1", originCity: "Djibouti Port", destinationCity: "Addis Ababa", distanceKm: 860, corridor: "A1 via Galafi", active: true },
  { id: "L2", originCity: "Djibouti Port", destinationCity: "Mojo Dry Port", distanceKm: 780, corridor: "A1 via Galafi", active: true },
  { id: "L3", originCity: "Berbera Port", destinationCity: "Dire Dawa", distanceKm: 420, corridor: "Via Togochale", active: true },
  { id: "L4", originCity: "Addis Ababa", destinationCity: "Hawassa", distanceKm: 275, corridor: "Via Ziway–Shashemene", active: true },
  { id: "L5", originCity: "Hawassa", destinationCity: "Djibouti Port", distanceKm: 1135, corridor: "Via Mojo Dry Port", active: true },
  { id: "L6", originCity: "Addis Ababa", destinationCity: "Mekelle", distanceKm: 780, corridor: "Via Dessie", active: true },
  { id: "L7", originCity: "Addis Ababa", destinationCity: "Bahir Dar", distanceKm: 565, corridor: "Via Debre Markos", active: true },
  { id: "L8", originCity: "Adama", destinationCity: "Dire Dawa", distanceKm: 330, corridor: "Via Awash", active: false },
];

export function laneById(id: string) {
  const lane = lanes.find((l) => l.id === id);
  if (!lane) throw new Error(`Unknown sample lane ${id}`);
  return lane;
}
