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
  fairingParachute: false,
  parachuteDeployed: false,
  detachedStages: [],
  boosterCount: 0,
  boosterFuel: 0,
  boosterSeparated: false,
  detachedBoosters: [],
  satelliteType: null,
  satelliteMissionName: "",
  satelliteTask: "",
  satelliteDeployed: false,
  satelliteOrbit: null,
  satelliteData: null,
  separationFlash: 0,
  lastEvent: ""
};

const SATELLITE_MISSIONS = {
  satelliteEarthObservation: { name: "地球观测卫星", task: "地表成像与遥感扫描" },
  satelliteWeather: { name: "气象卫星", task: "云图与气象观测" },
  satelliteScience: { name: "空间科学卫星", task: "空间粒子与辐射探测" }
};

// This is a simplified game model, not a real launch vehicle or engineering calculator.
export function getRocketFlightConfig(rocket) {
  const parts = rocket?.parts || [];
  const bottleParts = parts.filter(part => part.type === "bottleSmall" || part.type === "bottleLarge");
  const bottleTypes = bottleParts.length ? bottleParts.map(part => part.type) : ["bottleLarge"];
  const bottleCount = bottleTypes.length;
  const separatorCount = parts.filter(part => part.type === "separator").length;
  const stageCount = Math.max(1, Math.min(bottleCount, separatorCount + 1));
  const stageBottleCounts = Array(stageCount).fill(0);
  const stageFuelUnits = Array(stageCount).fill(0);
  bottleTypes.forEach((type, index) => {
    const stage = Math.min(stageCount - 1, Math.floor(index * stageCount / bottleCount));
    stageBottleCounts[stage] += 1;
    stageFuelUnits[stage] += type === "bottleSmall" ? 0.72 : 1;
  });

  const nozzleType = parts.find(part => part.type.startsWith("nozzle"))?.type || "nozzleMedium";
  const nozzleFlowFactor = nozzleType === "nozzleSmall" ? 0.78 : nozzleType === "nozzleLarge" ? 1.24 : 1;
  const nozzleThrustFactor = nozzleType === "nozzleSmall" ? 0.88 : nozzleType === "nozzleLarge" ? 1.12 : 1;
  const boosterPairCount = parts.filter(part => part.type === "boosterPair").length;
  const boosterCount = boosterPairCount * 2;
  const satelliteType = parts.find(part => Object.hasOwn(SATELLITE_MISSIONS, part.type))?.type || null;
  const satelliteMission = satelliteType ? SATELLITE_MISSIONS[satelliteType] : null;
  const fairingParachute = parts.some(part => part.type === "fairingParachute");

  return {
    bottleCount,
    separatorCount,
    stageCount,
    stageBottleCounts,
    stageFuelUnits,
    nozzleType,
    nozzleFlowFactor,
    nozzleThrustFactor,
    boosterPairCount,
    boosterCount,
    satelliteType,
    satelliteMissionName: satelliteMission?.name || "",
    satelliteTask: satelliteMission?.task || "",
    fairingParachute,
    hasParachute: fairingParachute || parts.some(part => part.type === "parachute")
  };
}

export function createFlightState(rocket) {
  const config = getRocketFlightConfig(rocket);
  return {
    ...INITIAL_FLIGHT,
    stage: 0,
    stageCount: config.stageCount,
    stageBottleCounts: config.stageBottleCounts,
    stageFuelUnits: config.stageFuelUnits,
    nozzleFlowFactor: config.nozzleFlowFactor,
    nozzleThrustFactor: config.nozzleThrustFactor,
    boosterPairCount: config.boosterPairCount,
    boosterCount: config.boosterCount,
    boosterFuel: config.boosterCount ? 100 : 0,
    satelliteType: config.satelliteType,
    satelliteMissionName: config.satelliteMissionName,
    satelliteTask: config.satelliteTask,
    fairingParachute: config.fairingParachute,
    hasParachute: config.hasParachute,
    water: 100,
    pressure: 5.5
  };
}

function advanceDetached(record, dt, extra = {}) {
  const detachedSpeed = Math.hypot(record.horizontalSpeed, record.verticalSpeed);
  const detachedDrag = 0.002 * detachedSpeed * detachedSpeed;
  const detachedAx = detachedSpeed > 0.01 ? -detachedDrag * record.horizontalSpeed / detachedSpeed : 0;
  const detachedAy = -9.81 - (detachedSpeed > 0.01 ? detachedDrag * record.verticalSpeed / detachedSpeed : 0);
  const nextVx = record.horizontalSpeed + detachedAx * dt;
  const nextVy = record.verticalSpeed + detachedAy * dt;
  const nextAltitude = record.altitude + nextVy * dt;
  const landed = nextAltitude <= 0 && record.elapsed > 0.25;
  return {
    ...record,
    ...extra,
    elapsed: record.elapsed + dt,
    altitude: landed ? 0 : Math.max(0, nextAltitude),
    horizontalDistance: record.horizontalDistance + nextVx * dt,
    horizontalSpeed: landed ? 0 : nextVx,
    verticalSpeed: landed ? 0 : nextVy,
    landed
  };
}

export function stepWaterRocket(previous, dt, rocket) {
  const missionStillScanning = previous.satelliteDeployed && (previous.satelliteData?.scanProgress || 0) < 100;
  if ((!previous.active && !missionStillScanning) || previous.paused) return previous;

  const config = getRocketFlightConfig(rocket);
  const stageCount = previous.stageCount || config.stageCount;
  const stage = Math.min(previous.stage || 0, stageCount - 1);
  const fuelUnits = previous.stageFuelUnits?.[stage] || config.stageFuelUnits[stage] || 1;
  const nozzleFlowFactor = previous.nozzleFlowFactor || config.nozzleFlowFactor || 1;
  const nozzleThrustFactor = previous.nozzleThrustFactor || config.nozzleThrustFactor || 1;
  const boosterCount = previous.boosterCount ?? config.boosterCount;
  const time = previous.time + dt;

  const waterDrainRate = 45 * nozzleFlowFactor / fuelUnits;
  const depletedWater = Math.max(0, previous.water - dt * waterDrainRate);
  const depletedPressure = depletedWater > 0
    ? 5.5 * Math.pow(depletedWater / 100, 1.35)
    : 0;

  const pitchRad = (previous.pitch * Math.PI) / 180;
  const stageMassFactor = 1 + stage * 0.35;
  const payloadMassFactor = previous.satelliteType ? 0.86 : 1;
  // Increased game-scale thrust so a multi-bottle design can reach the game's 1 km space scene.
  const mainThrustAcceleration = depletedWater > 0
    ? 300 * nozzleThrustFactor * (depletedPressure / 5.5) * (depletedWater / 100) * stageMassFactor * payloadMassFactor
    : 0;

  const previousBoosterFuel = previous.boosterFuel ?? (boosterCount ? 100 : 0);
  const boosterFuel = boosterCount && previousBoosterFuel > 0
    ? Math.max(0, previousBoosterFuel - dt * (100 / 4.2))
    : 0;
  const boosterThrustAcceleration = boosterCount && previousBoosterFuel > 0
    ? 26 * boosterCount
    : 0;
  const boosterJustSeparated = boosterCount > 0 && !previous.boosterSeparated && previousBoosterFuel > 0 && boosterFuel <= 0;

  const vx = previous.horizontalSpeed;
  const vy = previous.verticalSpeed;
  const speed = Math.hypot(vx, vy);
  const dragCoefficient = previous.parachuteDeployed ? 0.18 : 0.0011;
  const drag = dragCoefficient * speed * speed;
  const totalThrustAcceleration = mainThrustAcceleration + boosterThrustAcceleration;

  const ax = totalThrustAcceleration * Math.sin(pitchRad) - (speed > 0.01 ? drag * (vx / speed) : 0);
  const ay = totalThrustAcceleration * Math.cos(pitchRad) - 9.81 - (speed > 0.01 ? drag * (vy / speed) : 0);
  const nextVx = vx + ax * dt;
  const nextVy = vy + ay * dt;
  const nextDistance = previous.distance + nextVx * dt;
  const nextRawAltitude = previous.altitude + nextVy * dt;
  const altitude = Math.max(0, nextRawAltitude);
  const nextSpeed = Math.hypot(nextVx, nextVy);

  const detachedStages = (previous.detachedStages || []).map(record => advanceDetached(record, dt));
  const detachedBoosters = (previous.detachedBoosters || []).map(record => advanceDetached(record, dt));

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
    lastEvent = `第${stage + 1}级燃料耗尽，级间分离器已工作`;
  }

  let nextDetachedBoosters = detachedBoosters;
  if (boosterJustSeparated) {
    nextDetachedBoosters = [
      ...detachedBoosters,
      ...Array.from({ length: boosterCount }, (_, index) => ({
        boosterIndex: index,
        side: index % 2 === 0 ? -1 : 1,
        altitude,
        verticalSpeed: nextVy,
        horizontalDistance: nextDistance,
        horizontalSpeed: nextVx,
        elapsed: 0,
        landed: false
      }))
    ];
    separationFlash = Math.max(separationFlash, 0.8);
    lastEvent = "助推器燃料耗尽，双侧助推器已自动分离";
  }

  let parachuteDeployed = !!previous.parachuteDeployed;
  if (previous.hasParachute && !parachuteDeployed && nextVy <= 0 && altitude > 5) {
    parachuteDeployed = true;
    lastEvent = previous.fairingParachute
      ? "整流罩回收系统打开，降落伞已展开"
      : "到达最高点，降落伞已打开";
  }

  const satelliteThreshold = 1000;
  const satelliteDeployed = !!previous.satelliteDeployed || (
    !!previous.satelliteType &&
    previous.altitude < satelliteThreshold &&
    altitude >= satelliteThreshold &&
    nextVy > 0
  );
  let satelliteData = previous.satelliteData;
  let satelliteOrbit = previous.satelliteOrbit;
  if (satelliteDeployed) {
    satelliteOrbit = satelliteOrbit
      ? { ...satelliteOrbit, elapsed: satelliteOrbit.elapsed + dt }
      : { altitude: Math.max(satelliteThreshold, altitude), elapsed: 0 };
    const elapsed = (satelliteData?.elapsed || 0) + dt;
    satelliteData = {
      elapsed,
      scanProgress: Math.min(100, elapsed * 3.5),
      solarPower: Math.round(78 + Math.sin(elapsed * 0.35) * 12),
      temperature: Math.round(-32 + Math.sin(elapsed * 0.2) * 8),
      radiation: Math.round(8 + Math.abs(Math.sin(elapsed * 0.8)) * 17)
    };
    if (!previous.satelliteDeployed) {
      lastEvent = `${previous.satelliteMissionName || "科学卫星"}已分离，开始${previous.satelliteTask || "空间探测"}`;
    }
  }

  const landed = nextRawAltitude <= 0 && time > 1.1 && nextVy < 0;
  const powered = water > 0 || (boosterFuel > 0 && boosterCount > 0);
  let phase = powered ? "powered" : nextVy > 0 ? "coasting" : "descending";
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
    stageFuelUnits: previous.stageFuelUnits || config.stageFuelUnits,
    nozzleFlowFactor: previous.nozzleFlowFactor || config.nozzleFlowFactor,
    nozzleThrustFactor: previous.nozzleThrustFactor || config.nozzleThrustFactor,
    boosterCount,
    boosterFuel,
    boosterSeparated: previous.boosterSeparated || boosterJustSeparated,
    detachedBoosters: nextDetachedBoosters,
    hasParachute: previous.hasParachute ?? config.hasParachute,
    fairingParachute: previous.fairingParachute ?? config.fairingParachute,
    parachuteDeployed,
    satelliteType: previous.satelliteType || config.satelliteType,
    satelliteMissionName: previous.satelliteMissionName || config.satelliteMissionName,
    satelliteTask: previous.satelliteTask || config.satelliteTask,
    satelliteDeployed,
    satelliteOrbit,
    satelliteData,
    detachedStages: nextDetachedStages,
    separationFlash,
    lastEvent,
    maxAltitude: Math.max(previous.maxAltitude, altitude)
  };
}
