import {
  budgetItemInputSchema,
  type BudgetItem,
  type BudgetPaymentStatus,
  type Product,
} from "@adans/shared";
import type { ClockPort, PersistencePort } from "../ports";

export const BUDGET_PLANNER_SLUG = "wedding-budget-planner";

export type BudgetErrorCode =
  | "ENTITLEMENT_REQUIRED"
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "VALIDATION_ERROR";

export class BudgetDomainError extends Error {
  constructor(
    public readonly code: BudgetErrorCode,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "BudgetDomainError";
  }
}

export class EntitlementRequiredError extends BudgetDomainError {
  constructor(
    message = "Akses Wedding Budget Planner memerlukan Entitlement aktif. Silakan buka add-on terlebih dahulu."
  ) {
    super("ENTITLEMENT_REQUIRED", message, 403);
    this.name = "EntitlementRequiredError";
  }
}

export interface PlannerAccessResult {
  entitled: boolean;
  externalDeliveryUrl: string | null;
}

export interface BudgetStatusTotals {
  count: number;
  estimatedAmount: number;
  actualAmount: number;
}

export interface BudgetSummary {
  totalItems: number;
  totalEstimated: number;
  totalActual: number;
  remainingVariance: number;
  byStatus: Record<BudgetPaymentStatus, BudgetStatusTotals>;
}

export interface BudgetWorkspace {
  items: BudgetItem[];
  summary: BudgetSummary;
  externalDeliveryUrl: string | null;
}

export interface AddBudgetItemInput {
  category: string;
  itemName: string;
  estimatedAmount: number;
  actualAmount: number;
  status: BudgetPaymentStatus;
}

export interface EditBudgetItemInput {
  category?: string;
  itemName?: string;
  estimatedAmount?: number;
  actualAmount?: number;
  status?: BudgetPaymentStatus;
}

export interface BudgetService {
  checkPlannerAccess(userId: string): Promise<PlannerAccessResult>;
  getPlannerWorkspace(userId: string): Promise<BudgetWorkspace>;
  addBudgetItem(userId: string, input: AddBudgetItemInput): Promise<BudgetItem>;
  editBudgetItem(
    userId: string,
    itemId: string,
    patch: EditBudgetItemInput
  ): Promise<BudgetItem>;
  removeBudgetItem(userId: string, itemId: string): Promise<boolean>;
  exportBudgetCsv(userId: string): Promise<string>;
}

const STATUS_CSV_LABELS: Record<BudgetPaymentStatus, string> = {
  belum: "Belum",
  dp: "DP",
  lunas: "Lunas",
};

const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;

function formatCsvCell(value: string | number): string {
  if (typeof value === "number") {
    return String(value);
  }
  const safe = FORMULA_PREFIX_PATTERN.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function computeBudgetSummary(
  items: readonly BudgetItem[]
): BudgetSummary {
  const byStatus: Record<BudgetPaymentStatus, BudgetStatusTotals> = {
    belum: { count: 0, estimatedAmount: 0, actualAmount: 0 },
    dp: { count: 0, estimatedAmount: 0, actualAmount: 0 },
    lunas: { count: 0, estimatedAmount: 0, actualAmount: 0 },
  };

  let totalEstimated = 0;
  let totalActual = 0;

  for (const item of items) {
    totalEstimated += item.estimatedAmount;
    totalActual += item.actualAmount;

    const bucket = byStatus[item.status];
    bucket.count += 1;
    bucket.estimatedAmount += item.estimatedAmount;
    bucket.actualAmount += item.actualAmount;
  }

  return {
    totalItems: items.length,
    totalEstimated,
    totalActual,
    remainingVariance: totalEstimated - totalActual,
    byStatus,
  };
}

function readExternalDeliveryUrl(product: Product | null): string | null {
  const raw = product?.metadata?.delivery_url;
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function productUnlocksPlanner(product: Product | null): boolean {
  if (!product) {
    return false;
  }
  if (product.slug === BUDGET_PLANNER_SLUG) {
    return true;
  }
  if (
    product.type === "bundle" &&
    Array.isArray(product.metadata?.included_slugs)
  ) {
    return product.metadata.included_slugs.includes(BUDGET_PLANNER_SLUG);
  }
  return false;
}

/**
 * Composes persistent Wedding Budget Planner access control, summary math, CRUD, and export.
 */
export function createBudgetService(
  persistence: PersistencePort,
  clock: ClockPort
): BudgetService {
  async function checkAccess(userId: string): Promise<PlannerAccessResult> {
    const [plannerProduct, entitlements] = await Promise.all([
      persistence.getProductBySlug(BUDGET_PLANNER_SLUG),
      persistence.listEntitlementsByUser(userId),
    ]);

    const activeEntitlements = entitlements.filter(
      (item) => item.status === "active"
    );
    if (activeEntitlements.length === 0) {
      return { entitled: false, externalDeliveryUrl: null };
    }

    let entitled = false;
    if (
      plannerProduct &&
      activeEntitlements.some((item) => item.productId === plannerProduct.id)
    ) {
      entitled = true;
    } else {
      for (const entitlement of activeEntitlements) {
        const product = await persistence.getProductById(entitlement.productId);
        if (productUnlocksPlanner(product)) {
          entitled = true;
          break;
        }
      }
    }

    if (!entitled) {
      return { entitled: false, externalDeliveryUrl: null };
    }

    return {
      entitled: true,
      externalDeliveryUrl: readExternalDeliveryUrl(plannerProduct),
    };
  }

  async function requireAccess(userId: string): Promise<PlannerAccessResult> {
    const access = await checkAccess(userId);
    if (!access.entitled) {
      throw new EntitlementRequiredError();
    }
    return access;
  }

  async function requireOwnedBudgetItem(
    userId: string,
    itemId: string
  ): Promise<BudgetItem> {
    await requireAccess(userId);
    const existing = await persistence.getBudgetItemById(itemId);
    if (!existing) {
      throw new BudgetDomainError(
        "NOT_FOUND",
        "Item anggaran tidak ditemukan.",
        404
      );
    }
    if (existing.userId !== userId) {
      throw new BudgetDomainError(
        "FORBIDDEN",
        "Anda tidak memiliki akses ke item anggaran ini.",
        403
      );
    }
    return existing;
  }

  function validateBudgetItemPayload(candidate: AddBudgetItemInput): AddBudgetItemInput {
    const parsed = budgetItemInputSchema.safeParse(candidate);
    if (!parsed.success) {
      throw new BudgetDomainError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data item anggaran tidak valid.",
        400
      );
    }
    return parsed.data;
  }

  return {
    checkPlannerAccess: checkAccess,

    async getPlannerWorkspace(userId: string): Promise<BudgetWorkspace> {
      const access = await requireAccess(userId);
      const items = await persistence.listBudgetItemsByUser(userId);
      return {
        items,
        summary: computeBudgetSummary(items),
        externalDeliveryUrl: access.externalDeliveryUrl,
      };
    },

    async addBudgetItem(
      userId: string,
      input: AddBudgetItemInput
    ): Promise<BudgetItem> {
      await requireAccess(userId);
      const validated = validateBudgetItemPayload(input);
      return persistence.createBudgetItem({
        userId,
        category: validated.category,
        itemName: validated.itemName,
        estimatedAmount: validated.estimatedAmount,
        actualAmount: validated.actualAmount,
        status: validated.status,
        createdAt: clock.now().toISOString(),
      });
    },

    async editBudgetItem(
      userId: string,
      itemId: string,
      patch: EditBudgetItemInput
    ): Promise<BudgetItem> {
      const existing = await requireOwnedBudgetItem(userId, itemId);

      const hasChanges =
        patch.category !== undefined ||
        patch.itemName !== undefined ||
        patch.estimatedAmount !== undefined ||
        patch.actualAmount !== undefined ||
        patch.status !== undefined;

      if (!hasChanges) {
        throw new BudgetDomainError(
          "VALIDATION_ERROR",
          "Minimal satu kolom perubahan item anggaran wajib diisi.",
          400
        );
      }

      const validated = validateBudgetItemPayload({
        category: patch.category !== undefined ? patch.category : existing.category,
        itemName: patch.itemName !== undefined ? patch.itemName : existing.itemName,
        estimatedAmount:
          patch.estimatedAmount !== undefined
            ? patch.estimatedAmount
            : existing.estimatedAmount,
        actualAmount:
          patch.actualAmount !== undefined
            ? patch.actualAmount
            : existing.actualAmount,
        status: patch.status !== undefined ? patch.status : existing.status,
      });

      return persistence.updateBudgetItem(existing.id, {
        category: validated.category,
        itemName: validated.itemName,
        estimatedAmount: validated.estimatedAmount,
        actualAmount: validated.actualAmount,
        status: validated.status,
        updatedAt: clock.now().toISOString(),
      });
    },

    async removeBudgetItem(userId: string, itemId: string): Promise<boolean> {
      const existing = await requireOwnedBudgetItem(userId, itemId);
      const deleted = await persistence.deleteBudgetItem(existing.id);
      if (!deleted) {
        throw new BudgetDomainError(
          "NOT_FOUND",
          "Item anggaran tidak ditemukan.",
          404
        );
      }
      return true;
    },

    async exportBudgetCsv(userId: string): Promise<string> {
      await requireAccess(userId);
      const items = await persistence.listBudgetItemsByUser(userId);
      const header = [
        "Category",
        "Item Name",
        "Estimated (IDR)",
        "Actual (IDR)",
        "Status",
        "Updated At",
      ].join(",");

      const rows = items.map((item) =>
        [
          formatCsvCell(item.category),
          formatCsvCell(item.itemName),
          formatCsvCell(item.estimatedAmount),
          formatCsvCell(item.actualAmount),
          formatCsvCell(STATUS_CSV_LABELS[item.status]),
          formatCsvCell(item.updatedAt),
        ].join(",")
      );

      return [header, ...rows].join("\r\n");
    },
  };
}
