// Gobble Dash tuning: field size, escape goal, zones and the autumn palette.
// Every other module reads its numbers from here so the game stays easy to tune.

export const FIELD = { width: 960, height: 540, groundY: 452 };

export const ESCAPE_DISTANCE = 1500; // metres to the open gate and freedom
export const START_LIVES = 3;
export const START_GAP = 58; // farmer distance meter, 0 = caught by the farmer himself

export const GRAVITY = 2100;
export const JUMP_VELOCITY = -860;
export const TURKEY_X = 218;

export const ZONES = [
  { until: 500, name: "Sunflower Farmyard", skyTop: "#f9b64a", skyBottom: "#ffe3a1" },
  { until: 1000, name: "The Big Red Barn", skyTop: "#e98a3c", skyBottom: "#ffd98f" },
  { until: Infinity, name: "Grandma's Kitchen", skyTop: "#c96a32", skyBottom: "#f7c873" },
];

export function zoneFor(distance) {
  for (const zone of ZONES) if (distance < zone.until) return zone;
  return ZONES[ZONES.length - 1];
}

export const COLORS = {
  ink: "#33200d",
  cream: "#fff6dc",
  turkeyBody: "#8a5a2b",
  turkeyWing: "#6e421c",
  turkeyTail: "#b4472f",
  tailGold: "#e9a13b",
  farmerShirt: "#3f6d4e",
  farmerSkin: "#e8b08a",
  ovenBody: "#4b4f57",
  ovenDoor: "#2f3238",
  knifeBlade: "#d9dee6",
  corn: "#f6c93c",
  heart: "#d63b2f",
};
