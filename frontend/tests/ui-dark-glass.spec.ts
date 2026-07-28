import { expect, test, type Page } from "@playwright/test";

const THEME_STORAGE_KEY = "globaltw.theme";

const SALES_WORKSPACE_VIEWS = [
  "dashboard",
  "lead-finder",
  "prospect-list",
  "leads",
  "customers",
  "pipeline",
  "customer-pool",
  "whatsapp",
  "ai-agent",
  "plan-growth",
  "reminders",
  "memos",
  "documents",
  "commission",
  "reports",
  "tools",
  "sales-distillation",
  "knowledge",
  "exam",
  "wecom",
  "daily-reports",
  "competitors",
  "cases",
  "problems",
  "imports",
  "ai-config",
  "agent-skills",
  "profile"
] as const;

async function loginAsSales(page: Page) {
  await page.goto("/");
  await page.locator("#loginEmail").fill("shirley@GlobalTW.com");
  await page.locator("#loginPassword").fill("GlobalTW123");
  await page.locator("#loginButton").click();
  await expect(page.locator("body")).toHaveClass(/is-authenticated/u);
  await expect(page.locator("#scopeUser")).toContainText("Shirley");
}

async function loginAsAdmin(page: Page) {
  await page.goto("/");
  await page.locator("#loginEmail").fill("admin@GlobalTW.com");
  await page.locator("#loginPassword").fill("GlobalTW123");
  await page.locator("#loginButton").click();
  await expect(page.locator("body")).toHaveClass(/is-authenticated/u);
  await expect(page.locator("#scopeUser")).toContainText("Admin");
}

async function openView(page: Page, view: string) {
  const button = page.locator(`.nav button[data-view="${view}"]`).first();
  const section = button.locator("xpath=ancestor::details[1]");
  if (await section.count()) {
    await section.evaluate((node: HTMLDetailsElement) => {
      node.open = true;
    });
  }
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.locator(`#${view}`)).toHaveClass(/active/u);
}

async function apiFromPage<T>(
  page: Page,
  path: string,
  init: { method?: string; body?: unknown } = {}
) {
  return page.evaluate(async ({ requestPath, requestInit }) => {
    const method = requestInit.method ?? "GET";
    const csrfToken = document.cookie
      .split("; ")
      .find((part) => part.startsWith("gj_csrf="))
      ?.split("=")
      .slice(1)
      .join("=");
    const response = await fetch(requestPath, {
      method,
      headers: {
        "content-type": "application/json",
        ...(!["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase()) && csrfToken
          ? { "x-csrf-token": decodeURIComponent(csrfToken) }
          : {})
      },
      body: requestInit.body === undefined ? undefined : JSON.stringify(requestInit.body)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || `Request failed: ${response.status}`);
    return result;
  }, { requestPath: path, requestInit: init }) as Promise<T>;
}

async function waitForOpportunityDeck(page: Page) {
  await expect.poll(async () => {
    const cards = await page.locator("#opportunityDeck .opportunity-card").count();
    const empty = await page.locator("#opportunityDeck .opportunity-deck-empty").count();
    return cards + empty;
  }).toBeGreaterThan(0);
}

async function ensureOpportunityCard(page: Page) {
  await waitForOpportunityDeck(page);
  if (await page.locator("#opportunityDeck .opportunity-card").count()) return;

  const customerResult = await apiFromPage<{ customers: Array<{ id: string }> }>(page, "/api/customers");
  let customerId = customerResult.customers[0]?.id;
  if (!customerId) {
    const created = await apiFromPage<{ customer: { id: string } }>(page, "/api/customers", {
      method: "POST",
      body: {
        company: `E2E Deck Customer ${Date.now()}`,
        country: "Singapore",
        contact: "Deck Contract",
        stage: "Inquiry",
        amount: 0,
        health: 72,
        grade: "C"
      }
    });
    customerId = created.customer.id;
  }

  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  await apiFromPage(page, "/api/deals", {
    method: "POST",
    body: {
      customerId,
      title: `E2E Opportunity ${Date.now()}`,
      product: "Contract fixture",
      quantity: 2,
      unitPrice: 500,
      currency: "USD",
      nextAction: "Verify keyboard interaction",
      nextActionAt: tomorrow,
      expectedCloseAt: nextMonth
    }
  });

  await page.reload();
  await expect(page.locator("body")).toHaveClass(/is-authenticated/u);
  await expect(page.locator("#opportunityDeck .opportunity-card").first()).toBeVisible();
}

async function expectNoDocumentOverflow(page: Page) {
  await expect.poll(() => page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
  )).toBe(true);
}

async function expectNoLargeBrightSurface(page: Page, rootSelector: string) {
  const findings = await page.evaluate((selector) => {
    const root = document.querySelector<HTMLElement>(selector);
    if (!root) return [`missing root: ${selector}`];

    const rootRect = root.getBoundingClientRect();
    const candidates = [root, ...root.querySelectorAll<HTMLElement>("*")];
    const parseColors = (value: string) => Array.from(value.matchAll(
      /rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d+(?:\.\d+)?))?/giu
    )).map((match) => ({
      red: Number(match[1]),
      green: Number(match[2]),
      blue: Number(match[3]),
      alpha: match[4] === undefined ? 1 : Number(match[4])
    }));
    const isBright = ({ red, green, blue, alpha }: ReturnType<typeof parseColors>[number]) => {
      const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
      return alpha >= 0.82 && luminance >= 0.82;
    };

    return candidates.flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const isLarge = rect.width >= Math.min(320, rootRect.width * 0.45)
        && rect.height >= 96
        && rect.width * rect.height >= 36_000;
      const isVisible = rect.width > 0
        && rect.height > 0
        && style.display !== "none"
        && style.visibility !== "hidden";
      const hasBrightFill = [style.backgroundColor, style.backgroundImage]
        .flatMap(parseColors)
        .some(isBright);
      if (!isLarge || !isVisible || !hasBrightFill) return [];

      const identity = element.id
        ? `#${element.id}`
        : `${element.tagName.toLowerCase()}.${Array.from(element.classList).slice(0, 3).join(".")}`;
      return [`${identity} ${Math.round(rect.width)}x${Math.round(rect.height)} ${style.backgroundColor} ${style.backgroundImage}`];
    });
  }, rootSelector);

  expect(findings, `${rootSelector} must not contain a workstation-sized white surface`).toEqual([]);
}

async function expectNoLegacyBlue(page: Page, rootSelector: string) {
  const findings = await page.evaluate((selector) => {
    const root = document.querySelector<HTMLElement>(selector);
    if (!root) return [`missing root: ${selector}`];
    const candidates = [root, ...root.querySelectorAll<HTMLElement>("*")];
    const colorPattern = /rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d+(?:\.\d+)?))?/giu;

    return candidates.flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (!rect.width || !rect.height || style.visibility === "hidden" || style.display === "none") return [];
      const values = [
        style.color,
        style.backgroundColor,
        style.borderTopColor,
        style.borderRightColor,
        style.borderBottomColor,
        style.borderLeftColor,
        style.boxShadow
      ];
      const blue = values.some((value) => Array.from(value.matchAll(colorPattern)).some((match) => {
        const red = Number(match[1]);
        const green = Number(match[2]);
        const blueChannel = Number(match[3]);
        const alpha = match[4] === undefined ? 1 : Number(match[4]);
        return alpha >= 0.18 && blueChannel >= 120 && blueChannel - red >= 45 && blueChannel - green >= 20;
      }));
      if (!blue) return [];
      const identity = element.id
        ? `#${element.id}`
        : `${element.tagName.toLowerCase()}.${Array.from(element.classList).slice(0, 3).join(".")}`;
      return [identity];
    });
  }, rootSelector);

  expect(findings, `${rootSelector} must use green, neutral, warning, or danger semantics instead of legacy blue`).toEqual([]);
}

function dateAfterLocalDays(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

test.describe("dark glass workstation contracts", () => {
  test("defaults to the dark theme", async ({ page }) => {
    await loginAsSales(page);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("#themeToggle")).toHaveAttribute("aria-pressed", "false");
  });

  test("persists the light theme across refresh", async ({ page }) => {
    await loginAsSales(page);
    await page.locator("#themeToggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("#themeToggle")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("light");

    await page.reload();
    await expect(page.locator("body")).toHaveClass(/is-authenticated/u);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("#themeToggle")).toHaveAttribute("aria-pressed", "true");
    await openView(page, "profile");
    await expect(page.locator("#profileThemeToggle")).toHaveAttribute("aria-pressed", "true");
  });

  test("falls back to dark for an invalid stored theme", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "invalid-theme"), THEME_STORAGE_KEY);
    await loginAsSales(page);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("#themeToggle")).toHaveAttribute("aria-pressed", "false");
  });

  test("keeps the intelligence rail present at 1440px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);

    const command = page.locator("#topSearchWrap");
    await expect(command).toBeVisible();
    expect((await command.boundingBox())?.width).toBeGreaterThanOrEqual(220);
    await expect(page.locator("#topSearchInput")).toBeVisible();

    const rail = page.locator("#intelligenceRail");
    await expect(rail).toHaveAttribute("aria-hidden", "false");
    await expect(rail).toHaveAttribute("data-open", "");
    await expect(page.locator("#intelligenceRailToggle")).toHaveAttribute("aria-expanded", "true");
    const layout = await rail.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return {
        position: getComputedStyle(node).position,
        width: rect.width,
        left: rect.left,
        right: rect.right,
        viewportWidth: document.documentElement.clientWidth
      };
    });
    expect(layout.position).toBe("sticky");
    expect(layout.width).toBeGreaterThan(280);
    expect(layout.left).toBeGreaterThanOrEqual(0);
    expect(layout.right).toBeLessThanOrEqual(layout.viewportWidth + 1);
  });

  test("opens and closes the intelligence drawer at 1280px", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAsSales(page);

    const toggle = page.locator("#intelligenceRailToggle");
    const rail = page.locator("#intelligenceRail");
    const backdrop = page.locator("#intelligenceRailBackdrop");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(rail).toHaveAttribute("aria-hidden", "true");
    await expect(rail).toHaveAttribute("inert", "");
    await expect(toggle).toHaveAttribute("title", "打开 AI 情报栏");
    await expect(toggle).toHaveAttribute("aria-label", "打开 AI 情报栏");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAttribute("title", "关闭 AI 情报栏");
    await expect(toggle).toHaveAttribute("aria-label", "关闭 AI 情报栏");
    await expect(rail).toHaveClass(/is-open/u);
    await expect(rail).toHaveAttribute("aria-hidden", "false");
    await expect(rail).not.toHaveAttribute("inert", "");
    await expect(page.locator("#intelligenceRailClose")).toBeFocused();
    await expect(backdrop).toHaveClass(/is-open/u);
    await expect(backdrop).toHaveAttribute("aria-hidden", "false");

    await page.locator("#intelligenceRailClose").click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAttribute("title", "打开 AI 情报栏");
    await expect(toggle).toHaveAttribute("aria-label", "打开 AI 情报栏");
    await expect(rail).not.toHaveClass(/is-open/u);
    await expect(rail).toHaveAttribute("aria-hidden", "true");
    await expect(rail).toHaveAttribute("inert", "");
    await expect(toggle).toBeFocused();
    await expect(backdrop).not.toHaveClass(/is-open/u);
  });

  test("clears the desktop rail state when resizing from 1440px to 1280px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);

    const toggle = page.locator("#intelligenceRailToggle");
    const rail = page.locator("#intelligenceRail");
    const backdrop = page.locator("#intelligenceRailBackdrop");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(rail).toHaveAttribute("aria-hidden", "false");

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(rail).not.toHaveClass(/is-open/u);
    await expect(rail).toHaveAttribute("aria-hidden", "true");
    await expect(backdrop).not.toHaveClass(/is-open/u);
    await expect(backdrop).toHaveAttribute("aria-hidden", "true");

    await openView(page, "customers");
    await expect(page.locator("#customers")).toHaveClass(/active/u);
  });

  test("tablet flyouts remain clickable, single-open, and contained", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAsSales(page);
    const sections = page.locator("#appSidebar .nav-section");
    await sections.evaluateAll((nodes) => nodes.forEach((node) => {
      (node as HTMLDetailsElement).open = true;
    }));

    await page.setViewportSize({ width: 768, height: 800 });
    await expect.poll(() => sections.evaluateAll(
      (nodes) => nodes.filter((node) => (node as HTMLDetailsElement).open).length
    )).toBe(0);

    const businessSection = page.locator('[data-view="reminders"]').locator("xpath=ancestor::details[1]");
    const knowledgeSection = page.locator('[data-view="exam"]').locator("xpath=ancestor::details[1]");
    await businessSection.locator("summary").click();
    await expect(businessSection).toHaveAttribute("open", "");
    await expect.poll(() => page.locator('[data-view="reminders"]').evaluate((button) => {
      const rect = button.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return Boolean(hit && button.contains(hit));
    })).toBe(true);

    await knowledgeSection.locator("summary").click();
    await expect(knowledgeSection).toHaveAttribute("open", "");
    await expect(businessSection).not.toHaveAttribute("open", "");
    await page.locator('[data-view="exam"]').click();
    await expect(page.locator("#exam")).toHaveClass(/active/u);

    await knowledgeSection.locator("summary").click();
    await page.keyboard.press("Escape");
    await expect(knowledgeSection).not.toHaveAttribute("open", "");
    await expect(page.locator("#appSidebar .brand-copy")).toHaveCount(1);
    await expect(page.locator("#appSidebar .brand-copy")).toBeHidden();
    await expectNoDocumentOverflow(page);
  });

  test("mobile navigation is full width, closes predictably, and never widens the document", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAsSales(page);

    const toggle = page.locator("#navigationToggle");
    const close = page.locator("#navigationClose");
    const sidebar = page.locator(".sidebar");
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(sidebar).toHaveAttribute("inert", "");
    await expectNoDocumentOverflow(page);

    await toggle.click();
    await expect(sidebar).toHaveClass(/is-open/u);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(sidebar).not.toHaveAttribute("inert", "");
    await expect(toggle).toHaveAttribute("title", "关闭导航");
    await expect(toggle).toHaveAttribute("aria-label", "关闭导航");
    await expect(close).toBeVisible();
    await expect(close).toBeFocused();
    await expect(sidebar.locator(".brand-copy")).toBeVisible();
    await expect.poll(() => sidebar.evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return Math.abs(rect.left) <= 1 && Math.abs(rect.width - document.documentElement.clientWidth) <= 1;
    })).toBe(true);
    await expectNoDocumentOverflow(page);

    await close.click();
    await expect(sidebar).not.toHaveClass(/is-open/u);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(sidebar).toHaveAttribute("inert", "");
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("title", "打开导航");
    await expect(toggle).toHaveAttribute("aria-label", "打开导航");

    await toggle.click();
    await expect(sidebar).toHaveClass(/is-open/u);
    await sidebar.locator('[data-view="leads"]').click();
    await expect(page.locator("#leads")).toHaveClass(/active/u);
    await expect(sidebar).not.toHaveClass(/is-open/u);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expectNoDocumentOverflow(page);
  });

  test("dashboard opportunity deck keeps keyboard selection and intelligence context in sync", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);
    await ensureOpportunityCard(page);

    const deck = page.locator("#opportunityDeck");
    const activeCard = () => deck.locator('.opportunity-card[aria-selected="true"]');
    const stageTitle = page.locator("#opportunityStageTitle");
    const intelligenceTitle = page.locator("#intelligenceRailContent > .intelligence-rail-title");
    const expectSelectionContext = async () => {
      await expect(activeCard()).toHaveCount(1);
      const cardId = await activeCard().getAttribute("id");
      const title = await activeCard().locator("strong").innerText();
      expect(cardId).toBeTruthy();
      await expect(deck).toHaveAttribute("aria-activedescendant", cardId!);
      await expect(stageTitle).toHaveText(title);
      await expect(intelligenceTitle).toHaveText(title);
    };

    await expectSelectionContext();
    await deck.press("ArrowRight");
    await expectSelectionContext();
    await deck.press("ArrowLeft");
    await expectSelectionContext();

    await deck.press("Enter");
    await expect(page.locator("#pipeline")).toHaveClass(/active/u);
    await expect(page.locator("#dealDrawer")).toHaveClass(/open/u);
  });

  test("dashboard timeline only shows real events from today through the next 30 days", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);
    const marker = Date.now();
    const customer = await apiFromPage<{ customer: { id: string } }>(page, "/api/customers", {
      method: "POST",
      body: {
        company: `Timeline Customer ${marker}`,
        country: "Singapore",
        contact: "Timeline Buyer"
      }
    });
    const insideTitle = `发送报价 ${marker}`;
    const outsideTitle = `超期窗口报价 ${marker}`;
    await apiFromPage(page, "/api/deals", {
      method: "POST",
      body: {
        customerId: customer.customer.id,
        title: `Timeline Deal ${marker}`,
        product: "Industrial control cabinet",
        quantity: 1,
        unitPrice: 990_000,
        currency: "USD",
        nextAction: insideTitle,
        nextActionAt: dateAfterLocalDays(2),
        expectedCloseAt: dateAfterLocalDays(12)
      }
    });
    await apiFromPage(page, "/api/deals", {
      method: "POST",
      body: {
        customerId: customer.customer.id,
        title: `Outside Deal ${marker}`,
        product: "Industrial control cabinet",
        quantity: 1,
        unitPrice: 980_000,
        currency: "USD",
        nextAction: outsideTitle,
        nextActionAt: dateAfterLocalDays(31),
        expectedCloseAt: dateAfterLocalDays(45)
      }
    });

    await page.reload();
    await expect(page.locator("body")).toHaveClass(/is-authenticated/u);
    const timeline = page.locator("#tradeTimelineTrack");
    await expect(timeline).toContainText(insideTitle);
    await expect(timeline).not.toContainText(outsideTitle);
    await expect(timeline.locator(".trade-timeline-item.is-quote", { hasText: insideTitle })).toBeVisible();
    const displayedDates = await timeline.locator("time").allTextContents();
    expect(displayedDates.length).toBeGreaterThan(0);
    for (const date of displayedDates) {
      expect(date >= dateAfterLocalDays(0) && date <= dateAfterLocalDays(30), date).toBe(true);
    }
  });

  test("real-data workspaces do not reintroduce large light surfaces", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsAdmin(page);
    const marker = Date.now();
    await apiFromPage(page, "/api/reminders", {
      method: "POST",
      body: {
        title: `Glass reminder ${marker}`,
        ruleType: "inactive_customer",
        targetStage: "已报价",
        days: 3,
        dueAt: "按触发日期生成",
        channel: "站内",
        priority: "high"
      }
    });
    await page.reload();
    await expect(page.locator("body")).toHaveClass(/is-authenticated/u);

    await openView(page, "reminders");
    await page.locator('[data-reminder-view="rules"]').click();
    await expect(page.locator("#reminders .reminder-rule-card", { hasText: `Glass reminder ${marker}` })).toBeVisible();
    await expectNoLargeBrightSurface(page, "#reminders");

    await openView(page, "memos");
    await expect(page.locator("#memos .memo-content-box")).toBeVisible();
    await expectNoLargeBrightSurface(page, "#memos");

    await openView(page, "exam");
    await page.locator("#exam .page-head .btn", { hasText: "题库维护" }).click();
    await expect(page.locator("#question-bank")).toHaveClass(/active/u);
    await expect(page.locator("#questionBankList .question-bank-row").first()).toBeVisible();
    await expectNoLargeBrightSurface(page, "#question-bank");

    await page.locator("#notificationBellButton").click();
    await expect(page.locator("#inbox")).toHaveClass(/active/u);
    await expect(page.locator("#inbox .notification-center-shell")).toBeVisible();
    await expectNoLargeBrightSurface(page, "#inbox");

    await page.route("**/api/tools/website-scrape/preview", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          opportunities: [{
            id: `glass_candidate_${marker}`,
            company: `Glass Candidate ${marker}`,
            business: "Industrial automation",
            country: "Germany",
            website: `https://glass-${marker}.example`,
            contact: "Verified Buyer",
            contactInfo: `buyer-${marker}@example.test`,
            description: "Theme regression candidate",
            ownerId: "u_manager_alex",
            teamId: "europe",
            status: "contactable",
            createdAt: new Date().toISOString(),
            verifiedAt: new Date().toISOString(),
            statusChangedAt: new Date().toISOString(),
            parseMode: "reference",
            source: "website-reference",
            sourceLabel: "Website reference",
            sourceEvidence: []
          }]
        })
      });
    });
    await openView(page, "lead-finder");
    await page.locator("#leadAdvancedSettings").evaluate((node: HTMLDetailsElement) => {
      node.open = true;
    });
    await page.locator("#leadFinderUrlInput").fill(`https://glass-${marker}.example`);
    await page.locator("#leadFinderStartButton").click();
    const job = page.locator("#leadFinderJobList .lead-job-card").first();
    await expect(job).toBeVisible();
    await job.locator("[data-lead-job-open]").click();
    await expect(page.locator("#lead-task-detail")).toHaveClass(/active/u);
    for (const selector of [
      "#leadTaskDetailStage",
      "#leadTaskDetailMetrics",
      ".task-run-sources",
      "#leadTaskCleaningReport",
      ".task-run-candidates",
      ".task-run-phases",
      "#leadTaskStream"
    ]) {
      await expect(page.locator(`#lead-task-detail ${selector}`).first()).toBeVisible();
    }
    await expectNoLargeBrightSurface(page, "#lead-task-detail");
  });

  test("green semantic accents replace legacy blue in specialist workspaces", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);
    for (const theme of ["dark", "light"] as const) {
      if (theme === "light") await page.locator("#themeToggle").click();
      await openView(page, "sales-distillation");
      await expect(page.locator("#sales-distillation")).toHaveClass(/active/u);
      await expectNoLegacyBlue(page, "#sales-distillation");
      await openView(page, "agent-skills");
      await expect(page.locator("#agent-skills")).toHaveClass(/active/u);
      await expectNoLegacyBlue(page, "#agent-skills");
    }
  });

  test("database controls use the workstation palette for administrators", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsAdmin(page);
    for (const theme of ["dark", "light"] as const) {
      if (theme === "light") await page.locator("#themeToggle").click();
      await openView(page, "settings");
      await expectNoLegacyBlue(page, "#settings");
      if (theme === "dark") await expectNoLargeBrightSurface(page, "#settings");
      await openView(page, "database-maintenance");
      await expect(page.locator("#database-maintenance .database-file-picker")).toBeVisible();
      await expectNoLegacyBlue(page, "#database-maintenance");
      if (theme === "dark") await expectNoLargeBrightSurface(page, "#database-maintenance");
    }
  });

  test("removes traveling lights and stops the remaining presence motion on request", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);
    await expect(page.locator(".lead-funnel-travel-light")).toHaveCount(0);
    await openView(page, "ai-agent");
    const onlineDot = page.locator("#ai-agent .agent-online-dot");
    await expect(onlineDot).toBeVisible();
    const normalMotion = await onlineDot.evaluate((node) => {
      const style = getComputedStyle(node);
      return { name: style.animationName, duration: style.animationDuration, background: style.backgroundColor };
    });
    expect(normalMotion.name).toBe("workstation-online-presence");
    expect(Number.parseFloat(normalMotion.duration)).toBeGreaterThanOrEqual(3);
    expect(normalMotion.background).toBe("rgb(0, 232, 117)");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => onlineDot.evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
  });

  test("opens and scans every visible, permitted production navigation view", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginAsSales(page);
    await page.locator(".nav details").evaluateAll((details) => {
      details.forEach((node) => {
        (node as HTMLDetailsElement).open = true;
      });
    });

    const visibleViews = await page.locator(".nav button[data-view]").evaluateAll((buttons) => Array.from(new Set(
      buttons
        .filter((button) => {
          const element = button as HTMLButtonElement;
          const style = getComputedStyle(element);
          return !element.hidden
            && !element.disabled
            && style.display !== "none"
            && style.visibility !== "hidden"
            && element.getClientRects().length > 0;
        })
        .map((button) => (button as HTMLElement).dataset.view)
        .filter((view): view is string => Boolean(view))
    )));

    expect([...visibleViews].sort()).toEqual([...SALES_WORKSPACE_VIEWS].sort());
    expect(visibleViews).toHaveLength(28);
    await expect(page.locator('[data-view="settings"]')).toHaveAttribute("hidden", "");
    await expect(page.locator('[data-view="database-maintenance"]')).toHaveAttribute("hidden", "");
    await expect(page.locator('[data-view="settings"]')).toBeHidden();
    await expect(page.locator('[data-view="database-maintenance"]')).toBeHidden();

    for (const view of visibleViews) {
      await test.step(`open ${view}`, async () => {
        await openView(page, view);
        await expect(page.locator(".view.active")).toHaveCount(1);
        await expectNoLargeBrightSurface(page, `#${view}`);
        await expectNoLegacyBlue(page, `#${view}`);
      });
    }
  });
});
