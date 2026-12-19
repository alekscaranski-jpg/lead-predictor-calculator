import test from "node:test";
import assert from "node:assert/strict";

import { calculateForecast, getChartTicks } from "./calculator.js";

test("calculates the reference funnel counts", () => {
  assert.deepEqual(
    calculateForecast({
      revenueGoal: 10_000,
      averageOrderValue: 1_000,
      leadResponseRate: 40,
      prospectResponseRate: 20,
    }),
    {
      customers: 10,
      leads: 25,
      prospects: 125,
      customersPercent: 8,
      leadsPercent: 20,
      prospectsPercent: 100,
    },
  );
});

test("rounds each required stage up to whole people", () => {
  const forecast = calculateForecast({
    revenueGoal: 1_001,
    averageOrderValue: 1_000,
    leadResponseRate: 30,
    prospectResponseRate: 30,
  });

  assert.equal(forecast.customers, 2);
  assert.equal(forecast.leads, 7);
  assert.equal(forecast.prospects, 24);
});

test("rejects zero or invalid inputs", () => {
  const inputs = {
    revenueGoal: 10_000,
    averageOrderValue: 1_000,
    leadResponseRate: 40,
    prospectResponseRate: 20,
  };

  for (const [key, value] of [
    ["revenueGoal", 0],
    ["averageOrderValue", Number.NaN],
    ["leadResponseRate", 0],
    ["prospectResponseRate", 101],
  ]) {
    assert.throws(() => calculateForecast({ ...inputs, [key]: value }), RangeError);
  }
});

test("scales chart ticks to the current forecast size", () => {
  assert.deepEqual(getChartTicks(125), [0, 25, 50, 75, 100, 125]);
  assert.deepEqual(getChartTicks(3), [0, 1, 2, 3]);
  assert.throws(() => getChartTicks(0), RangeError);
});

test("rejects forecasts too large to represent safely", () => {
  assert.throws(
    () => calculateForecast({
      revenueGoal: Number.MAX_VALUE,
      averageOrderValue: 1,
      leadResponseRate: 40,
      prospectResponseRate: 20,
    }),
    RangeError,
  );
});
