export const INITIAL_FLIGHT = {
  active: false,
  paused: false,
  finished: false,
  phase: "ready",
  time: 0,
  altitude: 0,
  speed: 0,
  verticalSpeed: 0,
  horizontalSpeed: 0,
  distance: 0,
  pressure: 5.5,
  water: 100,
  pitch: 0,
  maxAltitude: 0,
  stage: 0,
  stageCount: 1,
  stageBottleCounts: [1],
  hasParachute: false,
  parachuteDeployed: false,
  detachedStages: [],
  separationFlash: 0,
  lastEvent: ""
};

// One bottle module is treated as one tank. Separators divide the stack into stages.
// This is a simplified educational model, not a real-world design calculator.
export function getRocketFlightConfig(rocket) {
  const parts = rocket?.parts || [];
  const bottles = parts.filter(part => part.type === "bottleSmall" || part.type === "bottleLarge");
  const bottleCount = Math.max(1, bottles.length);
  const separatorCount = parts.filter(part => part.type === "separator").length;
  const stageCount = Math.max(1, Math.min(bottleCount, separatorCount + 1));
  const stageBottleCounts = Array.from({ length: stageCount }, (_, stage) => {
    const end = Math.ceil((stage + 1) * bottleCount / stageCount);
    const start = Math.ceil(stage * bottleCount / stageCount);
    return Math.max(1, end - start);
  });

  return {
    bottleCount,
    separatorCount,
    stageCount,
    stageBottleCounts,
    hasParachute: parts.some(part => part.type === "parachute")
  };
}

export function createFlightState(rocket) {
  const config = getRocketFlightConfig(rocket);
  return {
    ...INITIAL_FLIGHT,
    stage: 0,
    stageCount: config.stageCount,
    stageBottleCounts: config.stageBottleCounts,
    hasParachute: config.hasParachute,
    water: 100,
    pressure: 5.5
  };
}

export function stepWaterRocket(previous, dt, rocket) {
  if (!previous.active || previous.paused) return previous;

  const config = getRocketFlightConfig(rocket);
  const stageCount = previous.stageCount || config.stageCount;
  const stage = Math.min(previous.stage || 0, stageCount - 1);
  const bottleCount = previous.stageBottleCounts?.[stage] || config.stageBottleCounts[stage] || 1;
  const time = previous.time + dt;

  // A two-litre-class bottle burns for roughly two seconds in this game model.
  const waterDrainRate = 45 / bottleCount;
  const depletedWater = Math.max(0, previous.water - dt * waterDrainRate);
  const depletedPressure = depletedWater > 0
    ? 5.5 * Math.pow(depletedWater / 100, 1.35)
    : 0;

  const pitchRad = (previous.pitch * Math.PI) / 180;
  const thrustAcceleration = depletedWater > 0
    ? 60 * Math.pow(depletedPressure / 5.5, 0.7) * Math.sqrt(depletedWater / 100)
    : 0;

  const vx = previous.horizontalSpeed;
  const vy = previous.verticalSpeed;
  const speed = Math.hypot(vx, vy);
  const dragCoefficient = previous.parachuteDeployed ? 0.18 : 0.0011;
  const drag = dragCoefficient * speed * speed;

  const ax = thrustAcceleration * Math.sin(pitchRad) - (speed > 0.01 ? drag * (vx / speed) : 0);
  const ay = thrustAcceleration * Math.cos(pitchRad) - 9.81 - (speed > 0.01 ? drag * (vy / speed) : 0);

  const nextVx = vx + ax * dt;
  const nextVy = vy + ay * dt;
  const nextDistance = previous.distance + nextVx * dt;
  const nextRawAltitude = previous.altitude + nextVy * dt;
  const altitude = Math.max(0, nextRawAltitude);
  const nextSpeed = Math.hypot(nextVx, nextVy);

  const detachedStages = (previous.detachedStages || []).map(detached => {
    const detachedSpeed = Math.hypot(detached.horizontalSpeed, detached.verticalSpeed);
    const detachedDrag = 0.002 * detachedSpeed * detachedSpeed;
    const detachedAx = detachedSpeed > 0.01 ? -detachedDrag * detached.horizontalSpeed / detachedSpeed : 0;
    const detachedAy = -9.81 - (detachedSpeed > 0.01 ? detachedDrag * detached.verticalSpeed / detachedSpeed : 0);
    const nextDetachedVx = detached.horizontalSpeed + detachedAx * dt;
    const nextDetachedVy = detached.verticalSpeed + detachedAy * dt;
    const nextDetachedAltitude = detached.altitude + nextDetachedVy * dt;
    const landed = nextDetachedAltitude <= 0 && detached.elapsed > 0.25;
    return {
      ...detached,
      elapsed: detached.elapsed + dt,
      altitude: landed ? 0 : Math.max(0, nextDetachedAltitude),
      horizontalDistance: detached.horizontalDistance + nextDetachedVx * dt,
      horizontalSpeed: landed ? 0 : nextDetachedVx,
      verticalSpeed: landed ? 0 : nextDetachedVy,
      landed
    };
  });

  let nextStage = stage;
  let water = depletedWater;
  let pressure = depletedPressure;
  let separationFlash = Math.max(0, (previous.separationFlash || 0) - dt);
  let lastEvent = previous.lastEvent || "";
  let nextDetachedStages = detachedStages;

  if (depletedWater <= 0 && stage < stageCount - 1) {
    nextDetachedStages = [
      ...detachedStages,
      {
        stage,
        altitude,
        verticalSpeed: nextVy,
        horizontalDistance: nextDistance,
        horizontalSpeed: nextVx,
        elapsed: 0,
        landed: false
      }
    ];
    nextStage = stage + 1;
    water = 100;
    pressure = 5.5;
    separationFlash = 0.9;
    lastEvent = `第${stage + 1}级燃料耗尽，分离器已工作`;
  }

  let parachuteDeployed = !!previous.parachuteDeployed;
  if (previous.hasParachute && !parachuteDeployed && nextVy <= 0 && altitude > 5) {
    parachuteDeployed = true;
    lastEvent = "到达最高点，降落伞已打开";
  }

  const landed = nextRawAltitude <= 0 && time > 1.1 && nextVy < 0;
  let phase = water > 0 ? "powered" : nextVy > 0 ? "coasting" : "descending";
  if (parachuteDeployed) phase = "parachute";
  if (landed) {
    phase = "landed";
    lastEvent = parachuteDeployed ? "降落伞回收完成，着陆成功" : "飞行结束，火箭已着陆";
  }

  return {
    ...previous,
    active: !landed,
    finished: landed,
    phase,
    time,
    altitude: landed ? 0 : altitude,
    speed: landed ? 0 : nextSpeed,
    verticalSpeed: landed ? 0 : nextVy,
    horizontalSpeed: landed ? 0 : nextVx,
    distance: nextDistance,
    pressure,
    water,
    stage: nextStage,
    stageCount,
    stageBottleCounts: previous.stageBottleCounts || config.stageBottleCounts,
    hasParachute: previous.hasParachute ?? config.hasParachute,
    parachuteDeployed,
    detachedStages: nextDetachedStages,
    separationFlash,
    lastEvent,
    maxAltitude: Math.max(previous.maxAltitude, altitude)
  };
}
