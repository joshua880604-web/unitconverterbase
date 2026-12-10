import {reportToolAction} from "./tool-analytics";
import { calculationURL, describeCalculation, embedCode, readCalculationFragment, shareFragmentPrefix, socialLinks, validateCalculation, type CalculationState, type ShareConfig } from "./calculation-share";

export function attachCalculationSharing(root: HTMLElement, read: () => CalculationState, apply: (state: CalculationState) => void) {
  if (!root.dataset.shareConfig) return;
  const config = JSON.parse(root.dataset.shareConfig) as ShareConfig;
  const panel = root.querySelector<HTMLElement>("[data-calculation-share]");
  const copy = panel?.querySelector<HTMLButtonElement>("[data-share-copy]");
  const native = panel?.querySelector<HTMLButtonElement>("[data-share-native]");
  const copyEmbed = panel?.querySelector<HTMLButtonElement>("[data-embed-copy]");
  const linkInput = panel?.querySelector<HTMLInputElement>("[data-share-url]");
  const codeInput = panel?.querySelector<HTMLTextAreaElement>("[data-embed-code]");
  const status = panel?.querySelector<HTMLElement>("[data-share-status]");
  const links = panel?.querySelectorAll<HTMLAnchorElement>("[data-social]");
  let snapshot: { url: string; code: string; text: string } | null = null;
  let revision = 0;
  let request = 0;
  function message(text: string) { if (status) status.textContent = text; }
  function refresh() {
    revision++;
    snapshot = null;
    if (copy) copy.disabled = true;
    if (native) { native.hidden = typeof navigator.share !== "function"; native.disabled = true; }
    if (copyEmbed) copyEmbed.disabled = true;
    if (linkInput) linkInput.value = "";
    if (codeInput) codeInput.value = "";
    links?.forEach(link => { link.removeAttribute("href"); link.setAttribute("aria-disabled", "true"); link.tabIndex = -1; });
    root.ownerDocument.querySelectorAll<HTMLAnchorElement>("[data-open-tool]").forEach(link => { link.href = "https://unitconverterbase.com" + config.path; });
    try {
      const state = validateCalculation(read(), config);
      const url = calculationURL(state, config);
      const { sourceLabel, resultLabel } = describeCalculation(state, config);
      const text = `${sourceLabel} ≈ ${resultLabel}\nCalculated with Unit Converter Base`;
      const code = config.embedPath ? embedCode(state, config) : "";
      snapshot = { url, code, text };
      if (linkInput) linkInput.value = url;
      if (codeInput) codeInput.value = code;
      if (copy) copy.disabled = false;
      if (native) native.disabled = false;
      if (copyEmbed) copyEmbed.disabled = false;
      const social = socialLinks(url, text);
      links?.forEach(link => { link.href = social[link.dataset.social as keyof typeof social]; link.removeAttribute("aria-disabled"); link.tabIndex = 0; });
      root.ownerDocument.querySelectorAll<HTMLAnchorElement>("[data-open-tool]").forEach(link => { link.href = url; });
      message("Ready to share this calculation.");
    } catch { message("Check the main input to prepare a calculation link."); }
  }
  async function copyText(kind: "url" | "code", event: Event) {
    if (!snapshot) return;
    const text = snapshot[kind]; const currentRevision = revision; const currentRequest = ++request;
    try {
      await navigator.clipboard.writeText(text);
      if (revision === currentRevision && request === currentRequest) {
        if (kind === "url") reportToolAction("share_link_copy", event);
        message(kind === "url" ? "Link copied." : "Embed code copied.");
      }
    } catch {
      if (revision === currentRevision && request === currentRequest) message(kind === "url" ? "Copy unavailable. Select the calculation link above to copy it manually." : "Copy unavailable. Select the iframe code above to copy it manually.");
    }
  }
  copy?.addEventListener("click", event => void copyText("url", event));
  copyEmbed?.addEventListener("click", event => void copyText("code", event));
  native?.addEventListener("click", async () => {
    if (!snapshot || typeof navigator.share !== "function") return;
    const currentRevision = revision; const currentRequest = ++request;
    try {
      await navigator.share({ title: config.title + " | Unit Converter Base", text: snapshot.text, url: snapshot.url });
      if (revision === currentRevision && request === currentRequest) message("Shared calculation.");
    } catch (error) {
      if (revision === currentRevision && request === currentRequest) message((error as { name?: string } | null)?.name === "AbortError" ? "Share cancelled." : "Sharing unavailable. Copy the link instead.");
    }
  });
  function restore() {
    if (!location.hash.startsWith(shareFragmentPrefix)) return;
    try {
      const state = readCalculationFragment(location.hash, config)!;
      apply(state);
      message("Shared calculation loaded. Results were calculated on this device.");
      root.querySelector<HTMLElement>("[data-status]")!.textContent = "Shared calculation loaded. Results were calculated on this device.";
    } catch {
      message("Shared calculation could not be loaded. Current settings were kept.");
      root.querySelector<HTMLElement>("[data-status]")!.textContent = "Shared calculation could not be loaded. Current settings were kept.";
    }
    try { history.replaceState(null, "", location.pathname + location.search); } catch { /* Sharing still works when history updates are blocked. */ }
  }
  root.addEventListener("conversionchange", refresh);
  root.addEventListener("heightchange", refresh);
  refresh(); restore();
  window.addEventListener("hashchange", restore);
}
