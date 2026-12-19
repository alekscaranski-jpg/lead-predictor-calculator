import { calculateForecast, getChartTicks } from "./calculator.js";
import { formatPercent } from "./formatting.js";
import { parseSavedSettings, serializeSettings } from "./settings.js";

const STORAGE_KEY = "lead-predictor.settings.v1";

const translations = {
  en: {
    language: "Language",
    campaignSettings: "Campaign settings",
    currency: "Currency",
    usd: "US Dollar",
    eur: "Euro",
    gbp: "British Pound",
    cad: "Canadian Dollar",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    averageOrder: "Avg. Order Value",
    forecastOverview: "FORECAST OVERVIEW",
    funnelBreakdown: "Funnel breakdown",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    conversionSettings: "CONVERSION SETTINGS",
    responseRates: "Response rates",
    liveForecast: "Live forecast",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate",
    leadHelp: "How many contacts become interested leads?",
    prospectHelp: "How many prospects respond to outreach?",
    formulaNote: "Estimates round up to whole people so your goal stays within reach.",
    invalidForecast: "Enter positive amounts and response rates between 1% and 100%.",
    invalidDates: "The campaign end date must be on or after the start date.",
    missingDates: "Choose both campaign dates.",
    resetSettings: "Reset settings",
    savedLocally: "Settings stay saved in this browser.",
    savedSettingsInvalid: "Saved settings were invalid and have been reset.",
    storageUnavailable: "Browser storage is unavailable; settings will not be saved.",
  },
  es: {
    language: "Idioma",
    campaignSettings: "Ajustes de campaña",
    currency: "Moneda",
    usd: "Dólar estadounidense",
    eur: "Euro",
    gbp: "Libra esterlina",
    cad: "Dólar canadiense",
    campaignStart: "Inicio de campaña",
    campaignEnd: "Fin de campaña",
    totalRevenue: "Ingresos totales",
    averageOrder: "Valor medio del pedido",
    forecastOverview: "RESUMEN DE PREVISIÓN",
    funnelBreakdown: "Desglose del embudo",
    prospects: "Prospectos",
    leads: "Leads",
    customers: "Clientes",
    conversionSettings: "AJUSTES DE CONVERSIÓN",
    responseRates: "Tasas de respuesta",
    liveForecast: "Previsión en vivo",
    leadResponseRate: "Tasa de respuesta de leads",
    prospectResponseRate: "Tasa de respuesta de prospectos",
    leadHelp: "¿Cuántos contactos se convierten en leads interesados?",
    prospectHelp: "¿Cuántos prospectos responden al contacto?",
    formulaNote: "Las estimaciones se redondean hacia arriba para alcanzar tu objetivo.",
    invalidForecast: "Introduce importes positivos y tasas de respuesta entre 1% y 100%.",
    invalidDates: "La fecha de fin debe ser igual o posterior a la fecha de inicio.",
    missingDates: "Elige ambas fechas de la campaña.",
    resetSettings: "Restablecer ajustes",
    savedLocally: "Los ajustes se guardan en este navegador.",
    savedSettingsInvalid: "Los ajustes guardados no eran válidos y se han restablecido.",
    storageUnavailable: "El almacenamiento del navegador no está disponible; no se guardarán los ajustes.",
  },
  bg: {
    language: "Език",
    campaignSettings: "Настройки на кампанията",
    currency: "Валута",
    usd: "Щатски долар",
    eur: "Евро",
    gbp: "Британска лира",
    cad: "Канадски долар",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общ приход",
    averageOrder: "Средна стойност на поръчката",
    forecastOverview: "ОБЩ ПРЕГЛЕД НА ПРОГНОЗАТА",
    funnelBreakdown: "Разбивка на фунията",
    prospects: "Потенциални клиенти",
    leads: "Лидове",
    customers: "Клиенти",
    conversionSettings: "НАСТРОЙКИ ЗА КОНВЕРСИЯ",
    responseRates: "Проценти на отговор",
    liveForecast: "Прогноза на живо",
    leadResponseRate: "Процент на отговор от лидове",
    prospectResponseRate: "Процент на отговор от потенциални клиенти",
    leadHelp: "Каква част от контактите се превръщат в заинтересовани лидове?",
    prospectHelp: "Каква част от потенциалните клиенти отговарят на съобщенията?",
    formulaNote: "Броят на хората се закръгля нагоре, за да останете в рамките на целта.",
    invalidForecast: "Въведете положителни суми и проценти на отговор между 1% и 100%.",
    invalidDates: "Крайната дата трябва да е на или след началната дата.",
    missingDates: "Изберете начална и крайна дата на кампанията.",
    resetSettings: "Нулиране на настройките",
    savedLocally: "Настройките се запазват в този браузър.",
    savedSettingsInvalid: "Запазените настройки са невалидни и бяха нулирани.",
    storageUnavailable: "Мястото за съхранение в браузъра не е достъпно; настройките няма да бъдат запазени.",
  },
};

const form = document.querySelector("#campaign-form");
const languageInput = document.querySelector("#language");
const currencyInput = document.querySelector("#currency");
const startDateInput = document.querySelector("#campaign-start");
const endDateInput = document.querySelector("#campaign-end");
const campaignPeriod = document.querySelector("#campaign-period");
const revenueInput = document.querySelector("#revenue");
const averageOrderInput = document.querySelector("#average-order");
const leadRateInput = document.querySelector("#lead-rate");
const prospectRateInput = document.querySelector("#prospect-rate");
const leadRateOutput = document.querySelector("#lead-rate-output");
const prospectRateOutput = document.querySelector("#prospect-rate-output");
const resetButton = document.querySelector("#reset-settings");
const status = document.querySelector("#forecast-status");
let persistenceMessage = "";
const stages = {
  prospects: {
    value: document.querySelector("#prospects-value"),
    chart: document.querySelector("#chart-prospects"),
    percent: document.querySelector("#prospects-percent"),
    bar: document.querySelector(".prospects-bar"),
    progress: document.querySelector(".prospects-progress"),
  },
  leads: {
    value: document.querySelector("#leads-value"),
    chart: document.querySelector("#chart-leads"),
    percent: document.querySelector("#leads-percent"),
    bar: document.querySelector(".leads-bar"),
    progress: document.querySelector(".leads-progress"),
  },
  customers: {
    value: document.querySelector("#customers-value"),
    chart: document.querySelector("#chart-customers"),
    percent: document.querySelector("#customers-percent"),
    bar: document.querySelector(".customers-bar"),
    progress: document.querySelector(".customers-progress"),
  },
};

function getLocale() {
  return {
    en: "en-US",
    es: "es-ES",
    bg: "bg-BG",
  }[languageInput.value];
}

function formatPeople(value) {
  return new Intl.NumberFormat(getLocale()).format(value);
}

function getDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function updateCampaignPeriod() {
  startDateInput.removeAttribute("aria-invalid");
  endDateInput.removeAttribute("aria-invalid");

  if (!startDateInput.value || !endDateInput.value) {
    campaignPeriod.textContent = translations[languageInput.value].missingDates;
    if (!startDateInput.value) startDateInput.setAttribute("aria-invalid", "true");
    if (!endDateInput.value) endDateInput.setAttribute("aria-invalid", "true");
    return translations[languageInput.value].missingDates;
  }

  if (endDateInput.value < startDateInput.value) {
    endDateInput.setAttribute("aria-invalid", "true");
    campaignPeriod.textContent = "—";
    return translations[languageInput.value].invalidDates;
  }

  const dateFormatter = new Intl.DateTimeFormat(getLocale(), {
    month: "short",
    day: "2-digit",
  });
  campaignPeriod.textContent = `${dateFormatter.format(getDate(startDateInput.value))} – ${dateFormatter.format(getDate(endDateInput.value))}`;
  return "";
}

function applyLanguage() {
  const language = languageInput.value;
  document.documentElement.lang = language;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const text = translations[language][element.dataset.i18n];
    if (text) element.textContent = text;
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    const text = translations[language][element.dataset.i18nAria];
    if (text) element.setAttribute("aria-label", text);
  });
}

function updateCurrencySymbol() {
  const formatter = new Intl.NumberFormat(getLocale(), {
    style: "currency",
    currency: currencyInput.value,
    currencyDisplay: "narrowSymbol",
  });
  const symbol = formatter.formatToParts(0).find((part) => part.type === "currency").value;
  document.querySelectorAll(".currency-symbol, .currency-icon").forEach((element) => {
    element.textContent = symbol;
  });
}

function setInvalidForecast(message) {
  Object.values(stages).forEach((stage) => {
    stage.value.textContent = "—";
    stage.chart.textContent = "—";
    stage.percent.textContent = "—";
    stage.bar.style.setProperty("--bar-width", "0%");
    stage.progress.style.setProperty("--progress", "0%");
  });
  document.querySelector(".chart").setAttribute("aria-label", message);
  status.textContent = message;
}

function updateRangeTrack(input) {
  const value = Number(input.value);
  const progress = ((value - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
  input.style.setProperty("--range-progress", `${progress}%`);
}

function updateChartAxis(maximum) {
  const ticks = getChartTicks(maximum);
  document.querySelectorAll(".chart-axis, .chart-grid").forEach((axis) => {
    axis.replaceChildren(...ticks.map((value) => {
      const tick = document.createElement("span");
      tick.textContent = formatPeople(value);
      return tick;
    }));
    axis.style.gridTemplateColumns = `repeat(${ticks.length}, minmax(0, 1fr))`;
  });
}

function updateForecast() {
  const inputs = [revenueInput, averageOrderInput, leadRateInput, prospectRateInput];
  inputs.forEach((input) => input.removeAttribute("aria-invalid"));
  leadRateOutput.textContent = formatPercent(Number(leadRateInput.value), getLocale(), 2);
  prospectRateOutput.textContent = formatPercent(Number(prospectRateInput.value), getLocale(), 2);
  const dateMessage = updateCampaignPeriod();
  let forecast;

  try {
    forecast = calculateForecast({
      revenueGoal: Number(revenueInput.value),
      averageOrderValue: Number(averageOrderInput.value),
      leadResponseRate: Number(leadRateInput.value),
      prospectResponseRate: Number(prospectRateInput.value),
    });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;

    const invalidInput = inputs.find((input) => {
      const value = Number(input.value);
      return input.value === "" || !Number.isFinite(value) || value <= 0;
    });

    if (invalidInput) {
      invalidInput.setAttribute("aria-invalid", "true");
    }

    setInvalidForecast(translations[languageInput.value].invalidForecast);
    return;
  }

  Object.entries(stages).forEach(([name, stage]) => {
    const count = forecast[name];
    const percent = forecast[`${name}Percent`];
    stage.value.textContent = formatPeople(count);
    stage.chart.textContent = formatPeople(count);
    stage.percent.textContent = formatPercent(percent, getLocale());
    stage.bar.style.setProperty("--bar-width", `${percent}%`);
    stage.progress.style.setProperty("--progress", `${percent}%`);
  });

  updateChartAxis(forecast.prospects);
  document.querySelector(".chart").setAttribute(
    "aria-label",
    `${formatPeople(forecast.prospects)} ${translations[languageInput.value].prospects}, ${formatPeople(forecast.leads)} ${translations[languageInput.value].leads}, ${formatPeople(forecast.customers)} ${translations[languageInput.value].customers}`,
  );
  status.textContent = dateMessage || persistenceMessage;
  return true;
}

function isStorageError(error) {
  return error instanceof DOMException
    && ["QuotaExceededError", "SecurityError"].includes(error.name);
}

function restoreSettings() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    if (!isStorageError(error)) throw error;
    return translations[languageInput.value].storageUnavailable;
  }

  if (raw === null) return "";

  try {
    const settings = parseSavedSettings(raw);
    if (!settings) {
      localStorage.removeItem(STORAGE_KEY);
      return translations[languageInput.value].savedSettingsInvalid;
    }

    languageInput.value = settings.language;
    currencyInput.value = settings.currency;
    startDateInput.value = settings.campaignStart;
    endDateInput.value = settings.campaignEnd;
    revenueInput.value = settings.revenue;
    averageOrderInput.value = settings.averageOrder;
    leadRateInput.value = settings.leadRate;
    prospectRateInput.value = settings.prospectRate;
    return "";
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    localStorage.removeItem(STORAGE_KEY);
    return translations[languageInput.value].savedSettingsInvalid;
  }
}

function persistSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, serializeSettings({
      language: languageInput.value,
      currency: currencyInput.value,
      campaignStart: startDateInput.value,
      campaignEnd: endDateInput.value,
      revenue: revenueInput.value,
      averageOrder: averageOrderInput.value,
      leadRate: leadRateInput.value,
      prospectRate: prospectRateInput.value,
    }));
    persistenceMessage = "";
  } catch (error) {
    if (!isStorageError(error)) throw error;
    persistenceMessage = translations[languageInput.value].storageUnavailable;
    status.textContent = persistenceMessage;
  }
}

function updateAndSave() {
  if (updateForecast()) persistSettings();
}

function resetSettings() {
  form.reset();
  leadRateInput.value = "40";
  prospectRateInput.value = "20";
  persistenceMessage = "";

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    if (!isStorageError(error)) throw error;
    persistenceMessage = translations[languageInput.value].storageUnavailable;
  }

  applyLanguage();
  updateCurrencySymbol();
  updateRangeTrack(leadRateInput);
  updateRangeTrack(prospectRateInput);
  updateAndSave();
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", updateAndSave);
form.addEventListener("change", updateAndSave);
leadRateInput.addEventListener("input", () => {
  updateRangeTrack(leadRateInput);
  updateAndSave();
});
prospectRateInput.addEventListener("input", () => {
  updateRangeTrack(prospectRateInput);
  updateAndSave();
});
languageInput.addEventListener("change", () => {
  applyLanguage();
  updateCurrencySymbol();
  updateAndSave();
});
currencyInput.addEventListener("change", updateCurrencySymbol);
resetButton.addEventListener("click", resetSettings);

persistenceMessage = restoreSettings();
applyLanguage();
updateCurrencySymbol();
updateRangeTrack(leadRateInput);
updateRangeTrack(prospectRateInput);
updateForecast();
