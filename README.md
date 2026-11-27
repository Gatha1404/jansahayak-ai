# JanSahayak AI

A React + Vite civic grievance reporting demo. Reports are stored in browser
LocalStorage; no API server or database is required.

## Live demo

The app is published on GitHub Pages at
https://gatha1404.github.io/jansahayak-ai/.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, or preview it with
`npm run preview`.

## Demo flow

- **Citizen view:** The app opens in the citizen experience. Add an issue description, attach an optional photo, and use
  **Use my location** to request browser GPS. If GPS is unavailable, the form offers a
  demo location in Mumbai. Submit to see the AI-style category, severity,
  department and generated ticket ID before publishing. The public tracker lists
  the seeded civic examples and reports created from this browser, searchable by
  ticket ID, issue, or location.
- **Developer demo view:** Select **Developer demo** in the navigation to open
  the municipal dashboard and view all reports. Update report status there, then
  switch back to **Citizen view** to see how the tracker changes.
- **AI assistant:** Open the floating helper for issue-routing guidance, photo
  tips, ticket tracking, or to add your browser/demo location to the report.
- **Trackers:** Search by ticket or issue, filter by status, follow the status
  timeline, and rate a resolved report. Seed road/pothole and streetlight
  tickets include local demo images; an uploaded citizen photo takes priority.
- **Demo data:** Reports and the selected demo view persist in LocalStorage.
  Use **Reset demo data** from the developer dashboard to restore the seeded
  examples.

The category/severity routing and municipal workflow are simulated client-side
for demonstrations. Road and streetlight reports have category-matched
before/after illustrations; they are demo proof images, not uploaded municipal
evidence. The Citizen/Developer switch is a presentation-only demo control,
not authentication or a security boundary: anyone using this browser can
switch views and inspect LocalStorage. Do not enter real or sensitive data.
Production access separation requires authenticated accounts and server-side
authorization on a backend.
