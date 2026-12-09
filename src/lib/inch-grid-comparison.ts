import { convertInchMeasurement, fractionalInches, inchDenominators } from "./inch-fractions";
import { formatResult } from "./conversion";
import { getCategory } from "../data/units";

/** Compare display grids using the original input; never feed a rounded label back. */
export function attachInchGridComparison(root: HTMLElement, select: (step: number) => void) {
  const panel = root.querySelector<HTMLElement>("[data-inch-grid-comparison]");
  const caption = panel?.querySelector<HTMLElement>("[data-inch-grid-input]");
  const status = panel?.querySelector<HTMLElement>("[data-inch-grid-status]");
  const rows = inchDenominators.map(step => ({
    step,
    result: panel?.querySelector<HTMLElement>(`[data-inch-grid-row="${step}"] [data-inch-grid-result]`),
    difference: panel?.querySelector<HTMLElement>(`[data-inch-grid-row="${step}"] [data-inch-grid-difference]`),
    button: panel?.querySelector<HTMLButtonElement>(`[data-inch-grid-choice="${step}"]`),
  }));
  rows.forEach(row => row.button?.addEventListener("click", () => { if (!row.button!.disabled) select(row.step); }));
  return (input: string, from: string, to: string, selectedStep: number | null) => {
    if (!panel || !caption || !status) return;
    panel.hidden = to !== "inch";
    caption.textContent = "";
    rows.forEach(row => {
      if (row.result) row.result.textContent = "—";
      if (row.difference) row.difference.textContent = "—";
      if (row.button) { row.button.disabled = true; row.button.setAttribute("aria-pressed", "false"); }
    });
    if (panel.hidden) return;
    try { convertInchMeasurement(input, from, "inch"); }
    catch (error) {
      status.textContent = error instanceof Error ? error.message : "Enter a valid measurement to compare ruler steps.";
      return;
    }
    const unit = getCategory("length").units.find(unit => unit.id === from);
    let valid = 0; let failure = "Enter a valid measurement to compare ruler steps.";
    rows.forEach(row => {
      try {
        const ruler = fractionalInches(input, from, row.step);
        if (row.result) row.result.textContent = `${ruler.exact ? "" : "≈ "}${ruler.label} in`;
        if (row.difference) row.difference.textContent = `${ruler.differenceMillimeters > 0 ? "+" : ""}${formatResult(ruler.differenceMillimeters, 6)} mm${ruler.exact ? " (exact)" : ""}`;
        if (row.button) { row.button.disabled = false; row.button.setAttribute("aria-pressed", String(selectedStep === row.step)); }
        valid++;
      } catch (error) { if (error instanceof Error) failure = error.message; }
    });
    if (valid) caption.textContent = `Original input: ${input.trim()} ${unit?.symbol ?? from}`;
    status.textContent = valid === rows.length
      ? "Choose a step to display its fraction above. Swap keeps the original measurement."
      : valid ? "Some steps are outside the supported range. Choose an available step or use Decimal inches."
      : failure;
  };
}
