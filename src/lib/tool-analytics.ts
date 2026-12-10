/** Only fixed action names and the server-rendered tool ID reach analytics. */
export type ToolAction = "tool_use" | "result_copy" | "csv_download" | "share_link_copy";

const revisions = new WeakMap<Element, number>();
let attached = false;
let used = false;

type AnalyticsWindow = Window & {
  __unitConverterGa4?: boolean;
  gtag?: (...args: unknown[]) => void;
};

function destination() {
  if (typeof window === "undefined") return null;
  const analytics = window as AnalyticsWindow;
  if (location.protocol !== "https:" || location.port ||
      !["unitconverterbase.com", "www.unitconverterbase.com"].includes(location.hostname) ||
      !analytics.__unitConverterGa4 || typeof analytics.gtag !== "function") return null;
  const tool = document.querySelector<HTMLScriptElement>("script[data-ga4][data-tool-id]")?.dataset.toolId;
  return tool && /^[a-z0-9-]{1,80}$/.test(tool) ? { analytics, tool } : null;
}

function send(action: ToolAction) {
  try {
    if (!["tool_use", "result_copy", "csv_download", "share_link_copy"].includes(action)) return;
    const target = destination();
    target?.analytics.gtag?.("event", action, { tool_id: target.tool });
  } catch { /* Analytics must never interrupt a calculator or export. */ }
}

/** Called by calculations, including invalid updates; never contains measurements. */
export function markToolCalculation(root: Element | null) {
  if (root) revisions.set(root, (revisions.get(root) ?? 0) + 1);
}

/** Call only after the existing success/revision guards, with the original user event. */
export function reportToolAction(action: Exclude<ToolAction, "tool_use">, event: Event) {
  if (event instanceof Event && event.isTrusted) send(action);
}

export function attachToolAnalytics() {
  if (attached || !destination()) return;
  const root = document.querySelector<HTMLElement>(".converter");
  if (!root) return;
  attached = true;
  const panel = root.querySelector<HTMLElement>("[data-conversion-list]");
  const pending = new WeakMap<Event, { main: number; list: number }>();
  function inspect(event: Event) {
    if (used || !event.isTrusted || !(event.target instanceof Element)) return;
    const element = event.target;
    if (event.type === "input" || event.type === "change") {
      if (!root!.contains(element) || !element.matches(
        'input[type="number"], input[type="radio"], input[type="checkbox"], select, [data-value], [data-list-input]',
      ) || element.closest("[data-calculation-share]")) return;
    } else if (event.type === "keydown") {
      if (!(event instanceof KeyboardEvent) || event.key !== "Enter" || event.isComposing ||
          !element.matches("[data-pound-record-input]")) return;
    } else {
      const button = element.closest<HTMLButtonElement>("button");
      if (!button || button.disabled || !Object.keys(button.dataset).some(key =>
        /(?:Example|Demo|Load|Reference)$/.test(key) || ["example", "demo", "load", "quickValue", "referenceValue", "heightCm", "inchGridChoice", "swap", "categoryTab"].includes(key),
      )) return;
    }
    pending.set(event, { main: revisions.get(root!) ?? 0, list: panel ? revisions.get(panel) ?? 0 : 0 });
  }
  function finish(event: Event) {
    const before = pending.get(event);
    if (!before) return;
    pending.delete(event);
    // The bubble phase follows all target/root calculation handlers. A microtask
    // from a native capture callback can run before those handlers in browsers.
    try {
      const main = (revisions.get(root!) ?? 0) !== before.main &&
        root!.querySelector<HTMLButtonElement>("[data-copy]")?.disabled === false;
      const list = panel && (revisions.get(panel) ?? 0) !== before.list &&
        panel.querySelector<HTMLButtonElement>("[data-list-download]")?.disabled === false;
      if (!used && (main || list)) { used = true; send("tool_use"); }
    } catch { /* Leave calculation behavior independent of telemetry. */ }
  }
  for (const type of ["input", "change", "click", "keydown"]) {
    document.addEventListener(type, inspect, true);
    document.addEventListener(type, finish);
  }
}
