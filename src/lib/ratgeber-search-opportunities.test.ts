import { describe, expect, it } from "vitest";
import { SEARCH_OPPORTUNITY_ARTICLES } from "./ratgeber-search-opportunities";
import { getAllRatgeberSlugs, getRatgeberArticle } from "./ratgeber";
import { ratgeberArticleJsonLd, ratgeberMetadata, productMetadata } from "./seo";
import type { Product } from "./types";
import productCatalog from "@/data/products.json";

describe("GSC-supported Elidor search opportunity", () => {
  const guide = SEARCH_OPPORTUNITY_ARTICLES[0];

  it("has a unique, discoverable URL and indexable German canonical", () => {
    expect(getAllRatgeberSlugs()).toHaveLength(12);
    expect(new Set(getAllRatgeberSlugs()).size).toBe(12);
    expect(getRatgeberArticle(guide.slug)).toEqual(guide);
    const meta = ratgeberMetadata(guide.title, guide.description, guide.slug, "de");
    expect(meta.alternates?.canonical).toBe("https://www.bosporus-gmbh.com/ratgeber/elidor-shampoo-grosshandel");
    expect(meta.alternates?.languages).not.toHaveProperty("tr");
    expect(meta.robots).toMatchObject({ index: true });
    expect(ratgeberMetadata(guide.title, guide.description, guide.slug, "tr").robots).toMatchObject({ index: false });
  });

  it("only references cataloged active Elidor products and adds no unsupported price claims", () => {
    expect(guide.relatedProductSkus).toHaveLength(4);
    for (const sku of guide.relatedProductSkus) {
      const product = productCatalog.find((p) => p.sku === sku);
      expect(product, sku).toBeDefined();
      expect(product?.is_active).toBe(true);
      expect(product?.name_de).toContain("Elidor Shampoo");
      expect(product?.name_de).toContain("400ml");
    }
    expect(guide.sections.length).toBeGreaterThanOrEqual(3);
    expect(guide.faq.length).toBeGreaterThanOrEqual(3);
    expect(ratgeberArticleJsonLd(guide)["@type"]).toBe("Article");
    expect(guide.intro).not.toMatch(/garantiert|zertifiziert|sofort lieferbar/i);
  });

  it("provides search-specific snippets without inventing prices", () => {
    const product = productCatalog.find((p) => p.sku === guide.relatedProductSkus[0]);
    expect(product).toBeDefined();
    const meta = productMetadata(product as Product, "de");
    expect(meta.description).toContain("Elidor Shampoo");
    expect(meta.description).toContain("400 ml");
    expect(meta.description).not.toMatch(/€|zertifiziert/i);
  });
});
