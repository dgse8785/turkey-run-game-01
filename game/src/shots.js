// Deterministic scenes for screenshots: ?shot=start|play|end|win&seed=1
// Each scene seeds the world and places actors by hand so a real render of the
// game shows its title, a mid-run chase with HUD, and an end screen.

export function stageShot(name, world) {
  world.reset(11);
  if (name === "play") {
    world.distance = 690;
    world.score = 845;
    world.lives = 2;
    world.gap = 46;
    world.stamina = 68;
    world.turkeyY = 356; // mid-jump over the oven
    world.grounded = false;
    world.obstacles = [
      { kind: "oven", x: 268, y: 452, w: 62, h: 84, duckable: false, hit: false },
      { kind: "knife", x: 620, y: 394, w: 52, h: 26, duckable: true, hit: false },
      { kind: "fence", x: 800, y: 452, w: 74, h: 46, duckable: false, hit: false },
    ];
    world.corns = [
      { x: 430, y: 334, taken: false },
      { x: 474, y: 334, taken: false },
      { x: 518, y: 334, taken: false },
    ];
    world.time = 2.4;
    return "play";
  }
  if (name === "end") {
    world.distance = 1180;
    world.score = 1320;
    world.lives = 0;
    world.gap = 6;
    world.finished = "caught";
    world.obstacles = [
      { kind: "oven", x: 560, y: 452, w: 62, h: 84, duckable: false, hit: false },
      { kind: "pumpkin", x: 730, y: 452, w: 44, h: 34, duckable: false, hit: false },
    ];
    world.time = 3.1;
    return "end";
  }
  if (name === "win") {
    world.distance = 1500;
    world.score = 2310;
    world.lives = 2;
    world.gap = 74;
    world.finished = "escaped";
    world.time = 1.6;
    return "end";
  }
  world.time = 1.2;
  world.obstacles = [
    { kind: "pumpkin", x: 700, y: 452, w: 44, h: 34, duckable: false, hit: false },
  ];
  world.corns = [{ x: 560, y: 410, taken: false }, { x: 604, y: 410, taken: false }];
  return "title";
}
