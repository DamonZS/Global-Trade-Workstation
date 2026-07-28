import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CircleCheck,
  FileText,
  Layers3,
  Lightbulb,
  Menu,
  Moon,
  PanelRightOpen,
  Route,
  ScanSearch,
  Sparkles,
  Sun,
  X,
  createIcons,
} from "lucide";

export type ThemePreference = "dark" | "light";

export interface IntelligenceContext {
  title?: string;
  status?: string | { label?: string; detail?: string };
  facts?: Array<string | { label?: string; value: string }>;
  evidence?: Array<string | { label?: string; detail?: string; href?: string }>;
  suggestions?: Array<
    string | { id?: string; title?: string; detail?: string; actionId?: string; actionLabel?: string }
  >;
  actions?: Array<{ id: string; label: string; disabled?: boolean }>;
}

const THEME_STORAGE_KEY = "globaltw.theme";
const DEFAULT_THEME: ThemePreference = "dark";
const DESKTOP_RAIL_QUERY = "(min-width: 1440px)";
const MOBILE_NAVIGATION_QUERY = "(max-width: 767px)";
const TABLET_NAVIGATION_QUERY = "(min-width: 768px) and (max-width: 1179px)";

const iconRegistry = {
  ArrowLeft,
  ArrowRight,
  Brain,
  CircleCheck,
  FileText,
  Layers3,
  Lightbulb,
  Menu,
  Moon,
  PanelRightOpen,
  Route,
  ScanSearch,
  Sparkles,
  Sun,
  X,
};

let initialized = false;
let currentTheme: ThemePreference | undefined;
let intelligenceContext: IntelligenceContext = {};
let railOpen = false;
let navigationOpen = false;
let navigationMenuOpenState: boolean[] | null = null;

function isBrowser(): boolean {
  return typeof document !== "undefined" && typeof window !== "undefined";
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "dark" || value === "light";
}

function readStoredTheme(): ThemePreference {
  if (!isBrowser()) return DEFAULT_THEME;

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(storedTheme) ? storedTheme : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function isDesktopRail(): boolean {
  if (!isBrowser()) return false;
  return typeof window.matchMedia === "function"
    ? window.matchMedia(DESKTOP_RAIL_QUERY).matches
    : window.innerWidth >= 1440;
}

function isMobileNavigation(): boolean {
  if (!isBrowser()) return false;
  return typeof window.matchMedia === "function"
    ? window.matchMedia(MOBILE_NAVIGATION_QUERY).matches
    : window.innerWidth <= 767;
}

function isTabletNavigation(): boolean {
  if (!isBrowser()) return false;
  return typeof window.matchMedia === "function"
    ? window.matchMedia(TABLET_NAVIGATION_QUERY).matches
    : window.innerWidth >= 768 && window.innerWidth <= 1179;
}

function elementFromId<T extends HTMLElement>(id: string): T | null {
  return isBrowser() ? document.getElementById(id) as T | null : null;
}

function focusControl(id: string): void {
  elementFromId<HTMLElement>(id)?.focus({ preventScroll: true });
}

function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  return element;
}

function addTextElement(
  parent: HTMLElement,
  tagName: keyof HTMLElementTagNameMap,
  text: string,
  className?: string,
): HTMLElement {
  const element = createElement(tagName, className);
  element.textContent = text;
  parent.append(element);
  return element;
}

function createIcon(name: string): HTMLElement {
  const icon = createElement("i");
  icon.dataset.lucide = name;
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function safeHref(value: string): string | null {
  if (!isBrowser()) return null;

  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function syncThemeToggles(theme: ThemePreference): void {
  if (!isBrowser()) return;

  const targetTheme = theme === "dark" ? "light" : "dark";
  const title = targetTheme === "light" ? "切换到浅色主题" : "切换到深色主题";
  const iconName = targetTheme === "light" ? "sun" : "moon";

  document.querySelectorAll<HTMLElement>("[data-theme-toggle]").forEach((toggle) => {
    toggle.dataset.theme = theme;
    toggle.setAttribute("aria-pressed", String(theme === "light"));
    toggle.setAttribute("title", title);
    toggle.setAttribute("aria-label", title);

    let icon = toggle.querySelector<HTMLElement>("[data-theme-icon], [data-lucide]");
    if (!icon) {
      icon = createIcon(iconName);
      icon.dataset.themeIcon = "";
      toggle.prepend(icon);
    }
    icon.dataset.lucide = iconName;
  });

  hydrateIcons();
}

function syncTheme(theme: ThemePreference): void {
  if (!isBrowser()) return;
  document.documentElement.dataset.theme = theme;
  syncThemeToggles(theme);
}

export function getTheme(): ThemePreference {
  currentTheme ??= readStoredTheme();
  return currentTheme;
}

export function setTheme(theme: ThemePreference): ThemePreference {
  currentTheme = isThemePreference(theme) ? theme : DEFAULT_THEME;

  if (isBrowser()) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch {
      // The page remains usable when storage is unavailable.
    }
  }

  syncTheme(currentTheme);
  window.dispatchEvent(new CustomEvent("globaltw:theme-change", { detail: { theme: currentTheme } }));
  return currentTheme;
}

export function hydrateIcons(root?: Document | HTMLElement): void {
  if (!isBrowser()) return;
  createIcons({ icons: iconRegistry, root: root ?? document });
}

function appendSection(content: HTMLElement, title: string, icon: string): HTMLElement {
  const section = createElement("section", "intelligence-rail-section");
  const heading = createElement("h3", "intelligence-rail-heading");
  heading.append(createIcon(icon));
  addTextElement(heading, "span", title);
  section.append(heading);
  content.append(section);
  return section;
}

function renderIntelligenceRail(): void {
  const content = elementFromId<HTMLElement>("intelligenceRailContent");
  if (!content) return;

  content.replaceChildren();

  if (intelligenceContext.title) {
    addTextElement(content, "h2", intelligenceContext.title, "intelligence-rail-title");
  }

  if (intelligenceContext.status) {
    const section = appendSection(content, "当前判断", "sparkles");
    const status = intelligenceContext.status;
    if (typeof status === "string") {
      addTextElement(section, "p", status, "intelligence-rail-status");
    } else {
      if (status.label) addTextElement(section, "strong", status.label, "intelligence-rail-status");
      if (status.detail) addTextElement(section, "p", status.detail, "intelligence-rail-detail");
    }
  }

  if (intelligenceContext.facts?.length) {
    const section = appendSection(content, "关键事实", "circle-check");
    const list = createElement("dl", "intelligence-rail-facts");
    intelligenceContext.facts.forEach((fact) => {
      const row = createElement("div");
      if (typeof fact === "string") {
        addTextElement(row, "dd", fact);
      } else {
        if (fact.label) addTextElement(row, "dt", fact.label);
        addTextElement(row, "dd", fact.value);
      }
      list.append(row);
    });
    section.append(list);
  }

  if (intelligenceContext.evidence?.length) {
    const section = appendSection(content, "证据", "file-text");
    const list = createElement("ul", "intelligence-rail-evidence");
    intelligenceContext.evidence.forEach((item) => {
      const entry = createElement("li");
      if (typeof item === "string") {
        entry.textContent = item;
      } else {
        const href = item.href ? safeHref(item.href) : null;
        if (href) {
          const link = createElement("a");
          link.href = href;
          link.textContent = item.label ?? item.detail ?? href;
          entry.append(link);
        } else if (item.label) {
          addTextElement(entry, "strong", item.label);
        }
        if (item.detail && item.detail !== item.label) addTextElement(entry, "span", item.detail);
      }
      list.append(entry);
    });
    section.append(list);
  }

  if (intelligenceContext.suggestions?.length) {
    const section = appendSection(content, "建议动作", "lightbulb");
    const list = createElement("ul", "intelligence-rail-suggestions");
    intelligenceContext.suggestions.forEach((suggestion) => {
      const entry = createElement("li");
      if (typeof suggestion === "string") {
        entry.textContent = suggestion;
      } else {
        if (suggestion.title) addTextElement(entry, "strong", suggestion.title);
        if (suggestion.detail) addTextElement(entry, "p", suggestion.detail);
        if (suggestion.actionId) {
          const button = createElement("button", "intelligence-rail-action");
          button.type = "button";
          button.dataset.intelligenceAction = suggestion.actionId;
          button.textContent = suggestion.actionLabel ?? "执行";
          entry.append(button);
        }
      }
      list.append(entry);
    });
    section.append(list);
  }

  if (intelligenceContext.actions?.length) {
    const actions = createElement("div", "intelligence-rail-actions");
    intelligenceContext.actions.forEach((action) => {
      const button = createElement("button", "intelligence-rail-action");
      button.type = "button";
      button.dataset.intelligenceAction = action.id;
      button.disabled = action.disabled ?? false;
      button.textContent = action.label;
      actions.append(button);
    });
    content.append(actions);
  }

  hydrateIcons(content);
}

function syncRailState(): void {
  const rail = elementFromId<HTMLElement>("intelligenceRail");
  const backdrop = elementFromId<HTMLElement>("intelligenceRailBackdrop");
  const toggle = elementFromId<HTMLElement>("intelligenceRailToggle");
  const desktop = isDesktopRail();
  const isOpen = desktop || railOpen;

  rail?.classList.toggle("is-open", isOpen);
  rail?.toggleAttribute("data-open", isOpen);
  rail?.setAttribute("aria-hidden", String(!isOpen));
  rail?.toggleAttribute("inert", !isOpen);

  backdrop?.classList.toggle("is-open", !desktop && isOpen);
  backdrop?.toggleAttribute("data-open", !desktop && isOpen);
  backdrop?.setAttribute("aria-hidden", String(desktop || !isOpen));

  if (toggle) {
    const label = isOpen && !desktop ? "关闭 AI 情报栏" : "打开 AI 情报栏";
    toggle.setAttribute("aria-controls", "intelligenceRail");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("title", label);
    toggle.setAttribute("aria-label", label);
  }

  if (!isOpen && rail?.contains(document.activeElement)) focusControl("intelligenceRailToggle");
}

function syncNavigationState(): void {
  const sidebar = elementFromId<HTMLElement>("appSidebar");
  const toggle = elementFromId<HTMLElement>("navigationToggle");
  const mobile = isMobileNavigation();
  const isOpen = !mobile || navigationOpen;

  sidebar?.classList.toggle("is-open", mobile && navigationOpen);
  sidebar?.setAttribute("aria-hidden", String(!isOpen));
  sidebar?.toggleAttribute("inert", !isOpen);
  document.body.classList.toggle("navigation-open", mobile && navigationOpen);

  if (toggle) {
    const label = mobile && navigationOpen ? "关闭导航" : "打开导航";
    toggle.setAttribute("aria-expanded", String(mobile && navigationOpen));
    toggle.setAttribute("title", label);
    toggle.setAttribute("aria-label", label);
  }

  if (!isOpen && sidebar?.contains(document.activeElement)) focusControl("navigationToggle");
}

function openNavigation(): void {
  if (!isMobileNavigation()) return;
  navigationOpen = true;
  closeRail();
  syncNavigationState();
  focusControl("navigationClose");
}

function closeNavigation(): void {
  navigationOpen = false;
  syncNavigationState();
}

function closeTabletNavigationMenus(except?: HTMLDetailsElement | null): void {
  if (!isTabletNavigation()) return;
  document.querySelectorAll<HTMLDetailsElement>("#appSidebar .nav-section[open]").forEach((section) => {
    if (section !== except) section.open = false;
  });
}

function navigationMenuSections(): HTMLDetailsElement[] {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>("#appSidebar .nav-section"));
}

function syncNavigationMenuLayout(): void {
  const sections = navigationMenuSections();
  if (isMobileNavigation()) {
    if (navigationMenuOpenState === null) {
      navigationMenuOpenState = sections.map((section) => section.open);
    }
    sections.forEach((section) => {
      section.open = true;
    });
    return;
  }

  if (navigationMenuOpenState !== null) {
    const previousState = navigationMenuOpenState;
    sections.forEach((section, index) => {
      section.open = previousState[index] ?? false;
    });
    navigationMenuOpenState = null;
  }

  if (isTabletNavigation()) {
    closeTabletNavigationMenus();
  }
}

function handleNavigationMenuToggle(event: Event): void {
  const section = event.target instanceof HTMLDetailsElement ? event.target : null;
  if (!section?.matches("#appSidebar .nav-section") || !section.open || !isTabletNavigation()) return;
  closeTabletNavigationMenus(section);
}

function openRail(): void {
  closeNavigation();
  railOpen = true;
  syncRailState();
  focusControl("intelligenceRailClose");
}

function closeRail(): void {
  if (!isDesktopRail()) railOpen = false;
  syncRailState();
}

function dispatchIntelligenceAction(id: string): void {
  if (!isBrowser()) return;
  window.dispatchEvent(
    new CustomEvent("globaltw:intelligence-action", {
      detail: { id, actionId: id, context: intelligenceContext },
    }),
  );
}

function handleDocumentClick(event: MouseEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const tabletSectionTitle = target.closest("#appSidebar .nav-section-title");
  if (tabletSectionTitle && isTabletNavigation()) {
    closeTabletNavigationMenus(tabletSectionTitle.closest<HTMLDetailsElement>(".nav-section"));
  } else if (!target.closest("#appSidebar .nav-section")) {
    closeTabletNavigationMenus();
  }

  if (target.closest("[data-theme-toggle]")) {
    setTheme(getTheme() === "dark" ? "light" : "dark");
    return;
  }

  if (target.closest("#navigationToggle")) {
    if (navigationOpen) closeNavigation();
    else openNavigation();
    return;
  }

  if (target.closest("#navigationClose")) {
    closeNavigation();
    return;
  }

  if (target.closest("#appSidebar [data-view]")) {
    closeNavigation();
    closeTabletNavigationMenus();
  }

  if (target.closest("#intelligenceRailToggle")) {
    if (railOpen && !isDesktopRail()) closeRail();
    else openRail();
    return;
  }

  if (target.closest("#intelligenceRailClose")) {
    closeRail();
    return;
  }

  const backdrop = target.closest("#intelligenceRailBackdrop");
  if (backdrop === target) {
    closeRail();
    return;
  }

  const action = target.closest<HTMLElement>("[data-intelligence-action]");
  const actionId = action?.dataset.intelligenceAction;
  if (actionId) dispatchIntelligenceAction(actionId);
}

export function setIntelligenceContext(context: IntelligenceContext): void {
  intelligenceContext = context ?? {};
  renderIntelligenceRail();
  syncRailState();
}

export function initUiRuntime(): void {
  if (!isBrowser()) return;

  currentTheme = readStoredTheme();
  syncTheme(currentTheme);
  renderIntelligenceRail();
  railOpen = isDesktopRail();
  syncRailState();
  navigationOpen = false;
  syncNavigationState();
  syncNavigationMenuLayout();

  if (initialized) return;
  initialized = true;

  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("toggle", handleNavigationMenuToggle, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavigation();
      closeRail();
      closeTabletNavigationMenus();
    }
  });

  if (typeof window.matchMedia === "function") {
    const desktopRail = window.matchMedia(DESKTOP_RAIL_QUERY);
    desktopRail.addEventListener("change", () => {
      railOpen = desktopRail.matches;
      syncRailState();
    });

    const mobileNavigation = window.matchMedia(MOBILE_NAVIGATION_QUERY);
    mobileNavigation.addEventListener("change", () => {
      if (!mobileNavigation.matches) navigationOpen = false;
      syncNavigationMenuLayout();
      syncNavigationState();
    });

    const tabletNavigation = window.matchMedia(TABLET_NAVIGATION_QUERY);
    tabletNavigation.addEventListener("change", () => {
      syncNavigationMenuLayout();
    });
  }
}
