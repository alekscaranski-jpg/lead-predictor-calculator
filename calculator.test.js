import test from "node:test";
import assert from "node:assert/strict";

import { calculateForecast, calculateMonthlyForecast, getChartTicks } from "./calculator.js";
import { formatPercent } from "./formatting.js";
import { parseSavedSettings, serializeSettings } from "./settings.js";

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

test("distributes forecast totals across campaign months", () => {
  const monthly = calculateMonthlyForecast({
    prospects: 125,
    leads: 25,
    customers: 10,
  }, 6);

  assert.deepEqual(monthly[2], {
    month: 3,
    prospects: 63,
    leads: 13,
    customers: 5,
  });
  assert.deepEqual(monthly[5], {
    month: 6,
    prospects: 125,
    leads: 25,
    customers: 10,
  });
  assert.throws(() => calculateMonthlyForecast({ prospects: 1, leads: 1, customers: 1 }, 0), RangeError);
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

test("round-trips saved campaign settings and ignores invalid values", () => {
  const settings = {
    language: "es",
    currency: "EUR",
    campaignStart: "2026-05-08",
    campaignEnd: "2026-11-04",
    revenue: "10000",
    averageOrder: "1000",
    leadRate: "40",
    prospectRate: "20",
  };

  assert.deepEqual(parseSavedSettings(serializeSettings(settings)), settings);
  assert.equal(
    parseSavedSettings(serializeSettings({ ...settings, language: "bg" })).language,
    "bg",
  );
  assert.equal(parseSavedSettings(serializeSettings({ ...settings, language: "fr" })).language, "fr");
  assert.equal(parseSavedSettings(serializeSettings({ ...settings, language: "de" })).language, "de");
  assert.equal(parseSavedSettings(null), null);
  assert.equal(parseSavedSettings(JSON.stringify({ version: 2 })), null);
  assert.equal(
    parseSavedSettings(serializeSettings({ ...settings, campaignStart: "2026-02-30" })),
    null,
  );
  assert.throws(() => parseSavedSettings("{"), SyntaxError);
});

test("formats live rates using the selected locale and precision", () => {
  assert.equal(formatPercent(40, "en-US", 2), "40.00%");
  assert.equal(formatPercent(20, "es-ES", 2), "20,00 %");
  assert.equal(formatPercent(40, "bg-BG", 2), "40,00%");
  assert.equal(formatPercent(40, "fr-FR", 2), "40,00 %");
  assert.equal(formatPercent(40, "de-DE", 2), "40,00 %");
});
