const languages = new Set(["en", "es", "bg", "fr", "de"]);
const currencies = new Set(["USD", "EUR", "GBP", "CAD"]);

function isValidDate(value) {
  if (value === "") return true;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

export function parseSavedSettings(raw) {
  if (raw === null) return null;

  const saved = JSON.parse(raw);
  if (
    saved?.version !== 1
    || !languages.has(saved.language)
    || !currencies.has(saved.currency)
    || !isValidDate(saved.campaignStart)
    || !isValidDate(saved.campaignEnd)
  ) {
    return null;
  }

  const revenue = Number(saved.revenue);
  const averageOrder = Number(saved.averageOrder);
  const leadRate = Number(saved.leadRate);
  const prospectRate = Number(saved.prospectRate);
  if (
    !Number.isFinite(revenue) || revenue <= 0
    || !Number.isFinite(averageOrder) || averageOrder <= 0
    || !Number.isInteger(leadRate) || leadRate < 1 || leadRate > 100
    || !Number.isInteger(prospectRate) || prospectRate < 1 || prospectRate > 100
  ) {
    return null;
  }

  return {
    language: saved.language,
    currency: saved.currency,
    campaignStart: saved.campaignStart,
    campaignEnd: saved.campaignEnd,
    revenue: String(revenue),
    averageOrder: String(averageOrder),
    leadRate: String(leadRate),
    prospectRate: String(prospectRate),
  };
}

export function serializeSettings(settings) {
  return JSON.stringify({ version: 1, ...settings });
}
