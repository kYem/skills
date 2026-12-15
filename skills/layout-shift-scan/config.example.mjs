// Copy next to your scratch files and fill in. Paths are relative to baseURL; storageState is a signed-in Playwright state file.
export default {
  baseURL: "http://localhost:3000",
  storageState: ".verify/state-owner.json",
  network: { latency: 400, downMbps: 4, upMbps: 1 },
  initScripts: [() => localStorage.setItem("cookie-consent", "essential")],
  pages: {
    jobs: "/org/jobs",
    settings: "/org/settings",
  },
  flows: {
    jobTabs: {
      path: "/org/jobs/<id>",
      steps: [
        ["Kanban", (p) => p.getByText("Kanban", { exact: true }).click()],
        ["Table", (p) => p.getByText("Table", { exact: true }).click()],
        ["open dialog", (p) => p.getByRole("button", { name: /invite/i }).click()],
        ["close dialog", (p) => p.keyboard.press("Escape")],
      ],
    },
  },
};
