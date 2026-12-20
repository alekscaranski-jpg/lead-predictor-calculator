function requirePositiveFinite(value, label) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive finite number.`);
  }
}

function requireResponseRate(value, label) {
  if (!Number.isFinite(value) || value <= 0 || value > 100) {
    throw new RangeError(`${label} must be greater than 0 and at most 100.`);
  }
}

function roundUpPeople(value) {
  if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER) {
    throw new RangeError("The forecast exceeds the supported number of people.");
  }

  return Math.ceil(value);
}

export function getChartTicks(maximum) {
  if (!Number.isSafeInteger(maximum) || maximum < 1) {
    throw new RangeError("The chart maximum must be a positive safe integer.");
  }

  const intervals = Math.min(5, maximum);
  return Array.from({ length: intervals + 1 }, (_, index) =>
    Math.round((maximum * index) / intervals),
  );
}

export function calculateMonthlyForecast(forecast, monthCount) {
  if (!Number.isSafeInteger(monthCount) || monthCount < 1) {
    throw new RangeError("The campaign month count must be a positive safe integer.");
  }

  const stages = ["prospects", "leads", "customers"];
  stages.forEach((stage) => {
    if (!Number.isSafeInteger(forecast?.[stage]) || forecast[stage] < 1) {
      throw new RangeError(`The ${stage} forecast must be a positive safe integer.`);
    }
  });

  return Array.from({ length: monthCount }, (_, index) => {
    const progress = (index + 1) / monthCount;
    return {
      month: index + 1,
      prospects: Math.ceil(forecast.prospects * progress),
      leads: Math.ceil(forecast.leads * progress),
      customers: Math.ceil(forecast.customers * progress),
    };
  });
}

export function calculateForecast({
  revenueGoal,
  averageOrderValue,
  leadResponseRate,
  prospectResponseRate,
}) {
  requirePositiveFinite(revenueGoal, "Revenue goal");
  requirePositiveFinite(averageOrderValue, "Average order value");
  requireResponseRate(leadResponseRate, "Lead response rate");
  requireResponseRate(prospectResponseRate, "Prospect response rate");

  const customers = roundUpPeople(revenueGoal / averageOrderValue);
  const leads = roundUpPeople((customers * 100) / leadResponseRate);
  const prospects = roundUpPeople((leads * 100) / prospectResponseRate);

  return {
    customers,
    leads,
    prospects,
    customersPercent: (customers / prospects) * 100,
    leadsPercent: (leads / prospects) * 100,
    prospectsPercent: 100,
  };
}
