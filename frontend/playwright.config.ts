import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL: "http://127.0.0.1:52777",
    trace: "retain-on-failure"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: [
    {
      command: "cross-env NODE_ENV=e2e CRM_STORE=memory PORT=42777 npm run dev --workspace backend",
      cwd: "..",
      url: "http://127.0.0.1:42777/api/health",
      reuseExistingServer: false,
      timeout: 20_000
    },
    {
      command: "cross-env VITE_API_TARGET=http://127.0.0.1:42777 npm run dev --workspace frontend -- --port 52777",
      cwd: "..",
      url: "http://127.0.0.1:52777/",
      reuseExistingServer: false,
      timeout: 20_000
    }
  ]
});
