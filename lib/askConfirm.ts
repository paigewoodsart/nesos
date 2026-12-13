// Yes/no questions and short notices in the planner's own style.
//
// These replace the browser's confirm() and alert(). Inside the Nesos Mac
// app the planner runs in a web view, where confirm() shows nothing and
// answers "no", so Delete account and every other "are you sure?" did
// nothing there.

const FONT = "var(--font-body), Inter, sans-serif";

function button(label: string, filled: boolean): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.style.cssText = [
    "padding:8px 14px",
    "font-size:11px",
    "text-transform:uppercase",
    "letter-spacing:0.15em",
    "cursor:pointer",
    "border-radius:0",
    `font-family:${FONT}`,
    filled
      ? "background:var(--color-paper-rust);color:#fff;border:1px solid var(--color-paper-rust)"
      : "background:transparent;color:var(--color-paper-ink-light);border:1px solid var(--color-paper-line)",
  ].join(";");
  return el;
}

function show(message: string, confirmLabel: string, withCancel: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.setAttribute("role", "alertdialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", message);
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(26,26,26,0.2);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)";

    const card = document.createElement("div");
    card.style.cssText =
      "background:var(--color-paper-cream);border-radius:2px;box-shadow:2px 3px 24px rgba(44,36,22,0.14);width:100%;max-width:380px;padding:22px 22px 18px";

    const text = document.createElement("p");
    text.textContent = message;
    text.style.cssText = `margin:0 0 18px;font-size:14px;line-height:1.5;color:var(--color-paper-ink);font-family:${FONT}`;

    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:flex-end;gap:8px";

    const close = (answer: boolean) => {
      document.removeEventListener("keydown", onKey, true);
      overlay.remove();
      resolve(answer);
    };
    // Caught before the planner sees it, so Return or Escape answers the
    // question and does nothing else on the page.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.preventDefault();
      e.stopPropagation();
      close(e.key === "Enter");
    };

    if (withCancel) {
      const cancel = button("Cancel", false);
      cancel.addEventListener("click", () => close(false));
      row.appendChild(cancel);
    }
    const ok = button(confirmLabel, true);
    ok.addEventListener("click", () => close(true));
    row.appendChild(ok);

    overlay.addEventListener("mousedown", (e) => {
      if (e.target === overlay) close(false);
      // Keeps whatever was being edited underneath from losing its place.
      e.preventDefault();
    });

    card.appendChild(text);
    card.appendChild(row);
    overlay.appendChild(card);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(overlay);
  });
}

/** Asks a yes/no question. Resolves true when the person confirms. */
export function askConfirm(message: string, confirmLabel = "Yes"): Promise<boolean> {
  return show(message, confirmLabel, true);
}

/** Shows a short message with one OK button. */
export function showNotice(message: string): Promise<void> {
  return show(message, "OK", false).then(() => undefined);
}
