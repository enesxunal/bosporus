import { NextResponse } from "next/server";
import { COMPANY, storeOpeningHoursLineEn } from "@/lib/company";
import { getCategories } from "@/lib/products";
import { RATGEBER_ARTICLES } from "@/lib/ratgeber";
import { NON_SEO_CATEGORY_SLUGS } from "@/lib/category-seo";

const BASE = COMPANY.website.replace(/\/$/, "");

export function GET() {
  const categories = getCategories()
    .filter((c) => !NON_SEO_CATEGORY_SLUGS.has(c.slug))
    .map((c) => `- ${c.name_de}: ${BASE}/products/${c.slug}`)
    .join("\n");

  const ratgeber = RATGEBER_ARTICLES
    .map((article) => `- ${article.h1}: ${BASE}/ratgeber/${article.slug}`)
    .join("\n");

  const body = `# Bosporus GmbH

Bosporus GmbH is a food and beverage wholesaler based in Cologne, Germany.

## Address
${COMPANY.street}, ${COMPANY.zip} ${COMPANY.city}, ${COMPANY.countryEn}

## Website
${BASE}

## Business
Food and beverage wholesale for restaurants, kiosks, cafés, snack bars, retailers and other commercial customers.

## Online ordering and verification
Online ordering is available only to commercial (B2B) customers after manual account approval. A German VAT identification number (USt-IdNr.) is optional when applying; the company may request business verification. Minimum order requirements depend on the ordering and delivery terms. No online checkout for private consumers.

## Business account application
${BASE}/register

## In-store shopping
Private consumers may also shop directly at the Cologne-Ossendorf location.

## Parking
Customer parking is available on site.

## Opening hours
${storeOpeningHoursLineEn()}

## Main categories
${categories}

## Buyer guides (German-language, editorial)
${ratgeber}

## Source of truth and freshness
The website's individual product pages are authoritative for current prices, units, stock display and ordering availability. Guides explain categories and identified catalog products but do not guarantee current stock, certifications or fixed prices. Official company identity and hours are listed on the website's legal and contact pages.

## Product catalog
${BASE}/products

## Legal identity
${BASE}/impressum

## Contact
${BASE}/contact

## About
${BASE}/about
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
