import { GEO_PATH } from "../market";

export function bindLocation(form: HTMLFormElement) {
  const button = form.querySelector<HTMLButtonElement>("[data-use-location]");
  const status = form.querySelector<HTMLElement>("[data-location-status]");
  if (!button || !status) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const words = button.dataset;
  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = words.wait ?? "";
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 30000 });
      });
      if (signal.aborted) return;
      const { latitude: lat, longitude: lng } = position.coords;
      const response = await fetch(GEO_PATH, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat, lng, locale: words.locale }), signal, cache: "no-store",
      });
      if (!response.ok) throw new Error();
      const { data } = await response.json();
      if (signal.aborted || !data || data.countryCode !== form.querySelector<HTMLInputElement>("[name=countryCode]")?.value) throw new Error();
      let filled = false;
      for (const key of ["postalCode", "city", "region", "address"]) {
        const field = form.elements.namedItem(key);
        if (field instanceof HTMLInputElement && !field.value.trim() && typeof data[key] === "string" && data[key]) {
          field.value = data[key];
          field.dispatchEvent(new Event("input", { bubbles: true }));
          filled = true;
        }
      }
      status.textContent = (filled ? words.ready : words.error) ?? "";
    } catch (error) {
      if (signal.aborted) return;
      const code = (error as { code?: number })?.code;
      status.textContent = (code === 1 ? words.denied : code === 3 ? words.timeout : words.error) ?? "";
    } finally {
      button.disabled = false;
    }
  }, { signal });
  return () => controller.abort();
}
