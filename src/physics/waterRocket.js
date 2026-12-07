export const INITIAL_FLIGHT = {
  active: false,
  paused: false,
  finished: false,
  time: 0,
  altitude: 0,
  speed: 0,
  verticalSpeed: 0,
  horizontalSpeed: 0,
  distance: 0,
  pressure: 5.5,
  water: 100,
  pitch: 0,
  maxAltitude: 0
};

// Educational game approximation, not a real-world engineering calculator.
export function stepWaterRocket(previous, dt) {
  if (!previous.active || previous.paused) return previous;

  const time = previous.time + dt;
  const water = Math.max(0, previous.water - dt * 34);
  const pressure = water > 0
    ? 5.5 * Math.pow(water / 100, 1.35)
    : 0;

  const pitchRad = (previous.pitch * Math.PI) / 180;
  const thrustAcceleration = water > 0
    ? 40 * (pressure / 5.5) * (water / 100)
    : 0;

  const vx = previous.horizontalSpeed;
  const vy = previous.verticalSpeed;
  const speed = Math.hypot(vx, vy);
  const drag = 0.0009 * speed * speed;

  const ax = thrustAcceleration * Math.sin(pitchRad) - (speed > 0.01 ? drag * (vx / speed) : 0);
  const ay = thrustAcceleration * Math.cos(pitchRad) - 9.81 - (speed > 0.01 ? drag * (vy / speed) : 0);

  const nextVx = vx + ax * dt;
  const nextVy = vy + ay * dt;
  const nextDistance = Math.max(0, previous.distance + nextVx * dt);
  const nextAltitude = previous.altitude + nextVy * dt;
  const altitude = Math.max(0, nextAltitude);
  const nextSpeed = Math.hypot(nextVx, nextVy);
  const maxAltitude = Math.max(previous.maxAltitude, altitude);

  const landed = nextAltitude <= 0 && time > 0.7 && nextVy < 0;
  return {
    ...previous,
    active: !landed,
    finished: landed,
    time,
    altitude,
    speed: nextSpeed,
    verticalSpeed: landed ? 0 : nextVy,
    horizontalSpeed: landed ? 0 : nextVx,
    distance: nextDistance,
    pressure,
    water,
    maxAltitude
  };
}
