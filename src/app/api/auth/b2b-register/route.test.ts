import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createUser: vi.fn(),
  upsert: vi.fn(),
  validateVatId: vi.fn(),
  sendAccountVerificationEmail: vi.fn(),
  sendWhatsAppToAdmins: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseAdminConfigured: () => true,
  createAdminClient: () => ({
    auth: { admin: { createUser: mocks.createUser } },
    from: () => ({ upsert: mocks.upsert }),
  }),
}));
vi.mock("@/lib/vies", () => ({ validateVatId: mocks.validateVatId }));
vi.mock("@/lib/auth-verification-email", () => ({ sendAccountVerificationEmail: mocks.sendAccountVerificationEmail }));
vi.mock("@/lib/whatsapp", () => ({ sendWhatsAppToAdmins: mocks.sendWhatsAppToAdmins }));
vi.mock("@/lib/whatsapp-messages", () => ({ whatsappAdminSignUp: () => "test" }));

import { POST } from "./route";

const validBody = {
  companyName: "Test Gastronomie",
  companyAddress: "Köln, Deutschland",
  contactPerson: "Test Person",
  phone: "+49 221 1234567",
  email: "test@example.com",
  password: "sample-password",
  locale: "de",
};

async function register(extra: Record<string, unknown> = {}) {
  return POST(new Request("http://localhost/api/auth/b2b-register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...validBody, ...extra }),
  }));
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.createUser.mockResolvedValue({ data: { user: { id: "test-user" } }, error: null });
  mocks.upsert.mockResolvedValue({ error: null });
  mocks.validateVatId.mockResolvedValue({ valid: true, name: "Test Gastronomie" });
  mocks.sendAccountVerificationEmail.mockResolvedValue({ ok: true });
});

describe("B2B kayıt vergi numarası", () => {
  it("numara olmadan başvuruyu beklemeye alır; vergi onayı vermez", async () => {
    const response = await register();
    expect(response.status).toBe(200);
    expect((await response.json()).success).toBe(true);
    expect(mocks.validateVatId).not.toHaveBeenCalled();
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ role: "b2b_pending", vat_id: null, vat_verified: false }),
      { onConflict: "id" },
    );
  });

  it("geçerli numarayı doğrular ama yönetici onayından önce yetki açmaz", async () => {
    const response = await register({ vatId: "de123456789" });
    expect(response.status).toBe(200);
    expect(mocks.validateVatId).toHaveBeenCalledWith("DE123456789");
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ vat_id: "DE123456789", vat_verified: false }),
      { onConflict: "id" },
    );
  });

  it("hatalı formatı hesap açmadan reddeder", async () => {
    const response = await register({ vatId: "217/123/45678" });
    expect(response.status).toBe(400);
    expect(mocks.createUser).not.toHaveBeenCalled();
  });

  it("VIES geçici erişim hatasında manuel başvuruya izin verir", async () => {
    mocks.validateVatId.mockResolvedValue({ valid: false, error: "VIES API nicht erreichbar" });
    const response = await register({ vatId: "DE123456789" });
    expect(response.status).toBe(200);
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ vat_verified: false }),
      { onConflict: "id" },
    );
  });

  it("VIES tarafından geçersiz bulunan numarayı reddeder", async () => {
    mocks.validateVatId.mockResolvedValue({ valid: false, error: "USt-IdNr. nicht gültig" });
    const response = await register({ vatId: "DE123456789" });
    expect(response.status).toBe(400);
    expect(mocks.createUser).not.toHaveBeenCalled();
  });
});
