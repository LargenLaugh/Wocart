import { afterEach, expect, it, vi } from "vitest";
import { bindLocation } from "../scripts/location";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function setup(granted: boolean) {
  const form = document.createElement("form");
  form.innerHTML = '<input name="countryCode" value="PL"><input name="postalCode"><input name="city" value="Typed town">' +
    '<input name="address"><button type="button" data-use-location data-denied="Denied" data-ready="Ready" data-error="Manual"></button>' +
    '<p data-location-status></p>';
  document.body.append(form);
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  const locate = vi.fn((accept, reject) => granted ? accept({ coords: { latitude: 1, longitude: 2 } }) : reject({ code: 1 }));
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: locate } });
  const dispose = bindLocation(form);
  return { form, locate, fetcher, dispose, button: form.querySelector("button")!, status: form.querySelector("p")! };
}

it("requests the position only on a click and never overwrites typed fields", async () => {
  const { form, locate, fetcher, dispose, button, status } = setup(true);
  fetcher.mockResolvedValue(Response.json({ data: { countryCode: "PL", postalCode: "00-001", city: "Other", address: "Test 1" } }));
  expect(locate).not.toHaveBeenCalled();
  button.click();
  await vi.waitFor(() => expect(status.textContent).toBe("Ready"));
  expect(new FormData(form).get("city")).toBe("Typed town");
  expect(new FormData(form).get("postalCode")).toBe("00-001");
  expect(new FormData(form).get("address")).toBe("Test 1");
  dispose();
  button.click();
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("keeps manual entry available and makes no request after denial", async () => {
  const { button, status, fetcher } = setup(false);
  button.click();
  await vi.waitFor(() => expect(status.textContent).toBe("Denied"));
  expect(button.disabled).toBe(false);
  expect(fetcher).not.toHaveBeenCalled();
});
