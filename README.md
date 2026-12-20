# Lead Predictor

A lightweight lead-funnel calculator inspired by the supplied dashboard reference. Enter a revenue goal, average order value, and response rates to estimate the prospects and leads needed to reach the goal.

**Live site:** [tsaryanski-lead-predictor-calculator.netlify.app](https://tsaryanski-lead-predictor-calculator.netlify.app)

The interface is available in English, Spanish, Bulgarian, French, and German.

## Run locally

Open `index.html` in a browser. The app uses plain HTML, CSS, and JavaScript with no build step or runtime dependencies.

## Forecast formulas

- Customers = revenue goal / average order value
- Leads = customers * 100 / lead response rate
- Prospects = leads * 100 / prospect response rate

## Deploy

The site is a static app and can be deployed from the repository root on Netlify.
