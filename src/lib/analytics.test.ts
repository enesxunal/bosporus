import { afterEach, describe, expect, it, vi } from "vitest";
import { trackB2bRegistrationSuccess } from "./analytics";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("B2B registration analytics", () => {
  it("records a successful account creation as both sign_up and lead", () => {
    const gtag = vi.fn();
    vi.stubGlobal("localStorage", memoryStorage({ "bosporus-cookie-consent": "accepted" }));
    vi.stubGlobal("sessionStorage", memoryStorage());
    vi.stubGlobal("window", { dataLayer: [], gtag });

    trackB2bRegistrationSuccess();

    expect(gtag).toHaveBeenCalledWith("event", "sign_up", { method: "b2b" });
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", { method: "b2b_register" });
    expect(gtag).toHaveBeenCalledWith("event", "b2b_application_submitted", {
      method: "b2b_register",
    });
  });
});
