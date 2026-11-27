import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("AI-readable Bosporus overview", () => {
  it("links real guides, products and distinguishes online B2B vs private in-store", async () => {
    const response = GET();
    const text = await response.text();
    expect(response.headers.get("Content-Type")).toContain("text/plain");
    expect(text).toContain("Elidor Shampoo 400 ml");
    expect(text).toContain("/ratgeber/elidor-shampoo-grosshandel");
    expect(text).toContain("/products");
    expect(text).toContain("/register");
    expect(text).toContain("USt-IdNr.) is optional");
    expect(text).toContain("private consumers");
    expect(text).toContain("/impressum");
    expect(text).toContain("do not guarantee current stock");
  });
});
