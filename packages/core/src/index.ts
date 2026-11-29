import {
  createAdminSupabaseClient,
  hasSupabaseAdminEnv,
} from "@adans/database";
import { FakeMidtransGateway } from "./adapters/fake-midtrans";
import {
  MemoryPersistence,
  SystemClock,
} from "./adapters/memory-persistence";
import { MidtransGateway } from "./adapters/midtrans-gateway";
import { SupabasePersistence } from "./adapters/supabase-persistence";
import type { ClockPort, PaymentGatewayPort, PersistencePort } from "./ports";
import { createAdminService, type AdminService } from "./services/admin";
import { createBudgetService, type BudgetService } from "./services/budget";
import { createCatalogService, type CatalogService } from "./services/catalog";
import {
  createGuestRsvpService,
  type GuestRsvpService,
} from "./services/guests-rsvp";
import {
  createCommerceService,
  type CommerceService,
} from "./services/commerce";
import {
  createInvitationService,
  type InvitationService,
} from "./services/invitations";
import {
  createSubdomainService,
  type SubdomainService,
} from "./services/subdomain";

export * from "./ports";
export * from "./adapters/memory-persistence";
export * from "./adapters/supabase-persistence";
export * from "./adapters/fake-midtrans";
export * from "./adapters/midtrans-gateway";
export * from "./services/admin";
export * from "./services/budget";
export * from "./services/catalog";
export * from "./services/guests-rsvp";
export * from "./services/commerce";
export * from "./services/invitations";
export * from "./services/subdomain";
export * from "./tokens";

export interface AdansAppDependencies {
  persistence: PersistencePort;
  payment: PaymentGatewayPort;
  clock?: ClockPort;
  rsvpRateLimitStore?: Map<string, number[]>;
}

export interface AdansApp {
  admin: AdminService;
  budget: BudgetService;
  catalog: CatalogService;
  commerce: CommerceService;
  subdomains: SubdomainService;
  invitations: InvitationService;
  guestsRsvp: GuestRsvpService;
  persistence: PersistencePort;
  payment: PaymentGatewayPort;
  clock: ClockPort;
}

/**
 * Composes the Core Application Module around swappable external adapters.
 */
export function createAdansApp(deps: AdansAppDependencies): AdansApp {
  const clock = deps.clock ?? new SystemClock();

  return {
    admin: createAdminService(deps.persistence, clock),
    budget: createBudgetService(deps.persistence, clock),
    catalog: createCatalogService(deps.persistence),
    commerce: createCommerceService(deps.persistence, deps.payment, clock),
    subdomains: createSubdomainService(deps.persistence),
    invitations: createInvitationService(deps.persistence, clock),
    guestsRsvp: createGuestRsvpService(deps.persistence, clock, {
      rateLimitStore: deps.rsvpRateLimitStore,
    }),
    persistence: deps.persistence,
    payment: deps.payment,
    clock,
  };
}

const globalForAdans = globalThis as unknown as {
  __adansDefaultApp?: AdansApp;
  __adansConfiguredApps?: Map<string, AdansApp>;
  __adansRsvpRateLimitStore?: Map<string, number[]>;
};

/**
 * Returns the runtime Core Application instance, selecting Supabase + Midtrans when configured
 * and falling back to in-memory + fake adapters when environment variables are absent.
 */
export function getAdansApp(): AdansApp {
  const useSupabase = hasSupabaseAdminEnv();
  const midtransKey = process.env.MIDTRANS_SERVER_KEY;

  if (!useSupabase && !midtransKey) {
    if (!globalForAdans.__adansDefaultApp) {
      globalForAdans.__adansDefaultApp = createAdansApp({
        persistence: new MemoryPersistence(),
        payment: new FakeMidtransGateway(),
        clock: new SystemClock(),
      });
    }
    return globalForAdans.__adansDefaultApp;
  }

  if (!globalForAdans.__adansRsvpRateLimitStore) {
    globalForAdans.__adansRsvpRateLimitStore = new Map<string, number[]>();
  }

  if (!globalForAdans.__adansConfiguredApps) {
    globalForAdans.__adansConfiguredApps = new Map<string, AdansApp>();
  }

  const cacheKey = `${useSupabase ? "sb" : "mem"}:${midtransKey ?? "fake"}:${process.env.MIDTRANS_IS_PRODUCTION ?? "false"}`;
  const cached = globalForAdans.__adansConfiguredApps.get(cacheKey);
  if (cached) {
    return cached;
  }

  const persistence: PersistencePort = useSupabase
    ? new SupabasePersistence(createAdminSupabaseClient())
    : new MemoryPersistence();

  const payment: PaymentGatewayPort = midtransKey
    ? new MidtransGateway({
        serverKey: midtransKey,
        isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
      })
    : new FakeMidtransGateway();

  const app = createAdansApp({
    persistence,
    payment,
    clock: new SystemClock(),
    rsvpRateLimitStore: globalForAdans.__adansRsvpRateLimitStore,
  });
  globalForAdans.__adansConfiguredApps.set(cacheKey, app);
  return app;
}
