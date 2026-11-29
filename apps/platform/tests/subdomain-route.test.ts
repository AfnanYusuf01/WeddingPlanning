import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/subdomains/check/route";

describe("GET /api/subdomains/check", () => {
  it("returns availability result for valid, short, reserved, and missing subdomain queries", async () => {
    const okRes = await GET(
      new Request("http://localhost:3000/api/subdomains/check?subdomain=Budi-Ani")
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("cache-control")).toContain("no-store");
    expect(await okRes.json()).toEqual({
      normalized: "budi-ani",
      available: true,
      reason: "available",
    });

    const reservedRes = await GET(
      new Request("http://localhost:3000/api/subdomains/check?subdomain=ADMIN")
    );
    expect(reservedRes.status).toBe(200);
    expect(await reservedRes.json()).toEqual({
      normalized: "admin",
      available: false,
      reason: "reserved",
    });

    const shortRes = await GET(
      new Request("http://localhost:3000/api/subdomains/check?subdomain=ab")
    );
    expect(shortRes.status).toBe(200);
    expect(await shortRes.json()).toEqual({
      normalized: "ab",
      available: false,
      reason: "too_short",
    });

    const missingRes = await GET(
      new Request("http://localhost:3000/api/subdomains/check")
    );
    expect(missingRes.status).toBe(200);
    expect(await missingRes.json()).toEqual({
      normalized: "",
      available: false,
      reason: "too_short",
    });
  });
});
