import { calculateForecast } from "./calculator.js";

const form = document.querySelector("#campaign-form");
const revenueInput = document.querySelector("#revenue");
const averageOrderInput = document.querySelector("#average-order");
const leadRateInput = document.querySelector("#lead-rate");
const prospectRateInput = document.querySelector("#prospect-rate");
const status = document.querySelector("#forecast-status");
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

function formatPeople(value) {
  return new Intl.NumberFormat().format(value);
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

function updateForecast() {
  const inputs = [revenueInput, averageOrderInput, leadRateInput, prospectRateInput];
  inputs.forEach((input) => input.removeAttribute("aria-invalid"));

  try {
    const forecast = calculateForecast({
      revenueGoal: Number(revenueInput.value),
      averageOrderValue: Number(averageOrderInput.value),
      leadResponseRate: Number(leadRateInput.value),
      prospectResponseRate: Number(prospectRateInput.value),
    });

    Object.entries(stages).forEach(([name, stage]) => {
      const count = forecast[name];
      const percent = forecast[`${name}Percent`];
      stage.value.textContent = formatPeople(count);
      stage.chart.textContent = formatPeople(count);
      stage.percent.textContent = `${Math.round(percent)}%`;
      stage.bar.style.setProperty("--bar-width", `${percent}%`);
      stage.progress.style.setProperty("--progress", `${percent}%`);
    });

    document.querySelector(".chart").setAttribute(
      "aria-label",
      `Forecast funnel: ${forecast.prospects} prospects, ${forecast.leads} leads, ${forecast.customers} customers`,
    );
    status.textContent = "";
  } catch (error) {
    const invalidInput = inputs.find((input) => {
      const value = Number(input.value);
      return input.value === "" || !Number.isFinite(value) || value <= 0;
    });

    if (invalidInput) {
      invalidInput.setAttribute("aria-invalid", "true");
    }

    setInvalidForecast(error.message);
  }
}

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("input", updateForecast);
form.addEventListener("change", updateForecast);
leadRateInput.addEventListener("input", () => {
  updateRangeTrack(leadRateInput);
  updateForecast();
});
prospectRateInput.addEventListener("input", () => {
  updateRangeTrack(prospectRateInput);
  updateForecast();
});

updateForecast();
