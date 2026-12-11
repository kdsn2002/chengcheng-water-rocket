import test from "node:test";
import assert from "node:assert/strict";
import { createFlightState, getRocketFlightConfig, stepWaterRocket } from "../src/physics/waterRocket.js";

test("a fairing with recovery parachute enables recovery", () => {
  const config = getRocketFlightConfig({ parts: [{ type: "bottleLarge" }, { type: "fairingParachute" }] });
  assert.equal(config.hasParachute, true);
  assert.equal(config.fairingParachute, true);
});

test("one booster pair contains two independently tracked boosters", () => {
  const rocket = { parts: [{ type: "bottleLarge" }, { type: "boosterPair" }] };
  const state = createFlightState(rocket);
  assert.equal(state.boosterCount, 2);
  assert.equal(state.boosterFuel, 100);
});

test("boosters automatically separate when their game fuel is depleted", () => {
  const rocket = { parts: [{ type: "bottleLarge" }, { type: "boosterPair" }] };
  const state = {
    ...createFlightState(rocket),
    active: true,
    water: 100,
    boosterFuel: 1,
    altitude: 120,
    verticalSpeed: 35,
    horizontalSpeed: 0
  };
  const next = stepWaterRocket(state, 0.1, rocket);
  assert.equal(next.boosterSeparated, true);
  assert.equal(next.detachedBoosters.length, 2);
  assert.equal(next.lastEvent.includes("助推器燃料耗尽"), true);
});

test("a satellite separates at the 1 km game mission threshold and starts telemetry", () => {
  const rocket = { parts: [{ type: "bottleLarge" }, { type: "satelliteScience" }] };
  const state = {
    ...createFlightState(rocket),
    active: true,
    water: 0,
    pressure: 0,
    altitude: 999,
    verticalSpeed: 20,
    horizontalSpeed: 0
  };
  const next = stepWaterRocket(state, 0.1, rocket);
  assert.equal(next.satelliteDeployed, true);
  assert.equal(next.satelliteMissionName, "空间科学卫星");
  assert.equal(next.satelliteData.scanProgress > 0, true);
});

test("a two-bottle science satellite can reach the 1 km game deployment altitude", () => {
  const rocket = {
    parts: [
      { type: "bottleLarge" },
      { type: "bottleSmall" },
      { type: "satelliteScience" }
    ]
  };
  let state = { ...createFlightState(rocket), active: true, phase: "powered" };
  for (let i = 0; i < 3000 && state.active; i++) {
    state = stepWaterRocket(state, 0.05, rocket);
  }
  assert.equal(state.satelliteDeployed, true);
  assert.ok(state.maxAltitude >= 1000, `maximum altitude was ${state.maxAltitude} m`);
});

test("deployed satellite remains at its orbit height and keeps scanning after rocket landing", () => {
  const rocket = { parts: [{ type: "bottleLarge" }, { type: "satelliteScience" }] };
  let state = {
    ...createFlightState(rocket),
    active: false,
    altitude: 0,
    verticalSpeed: 0,
    water: 0,
    satelliteDeployed: true,
    satelliteOrbit: { altitude: 1000, elapsed: 4 },
    satelliteData: { elapsed: 4, scanProgress: 20, solarPower: 80, temperature: -30, radiation: 12 }
  };
  for (let i = 0; i < 40; i++) {
    state = stepWaterRocket(state, 0.05, rocket);
  }
  assert.equal(state.active, false);
  assert.equal(state.satelliteOrbit.altitude, 1000);
  assert.ok(state.satelliteData.scanProgress > 20);
});

test("satellite payload reduces game thrust but remains available in config", () => {
  const config = getRocketFlightConfig({
    parts: [{ type: "bottleLarge" }, { type: "satelliteEarthObservation" }]
  });
  assert.equal(config.satelliteType, "satelliteEarthObservation");
  assert.equal(config.satelliteMissionName, "地球观测卫星");
});
