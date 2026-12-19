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
  return Math.ceil(value);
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
