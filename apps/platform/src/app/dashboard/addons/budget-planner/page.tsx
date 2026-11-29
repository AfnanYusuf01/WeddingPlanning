import { BUDGET_PLANNER_SLUG, getAdansApp } from "@adans/core";
import { BudgetPlannerView } from "@/components/dashboard/budget-planner-view";
import { requireServerAuthSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function DashboardBudgetPlannerPage() {
  const session = await requireServerAuthSession(
    "/dashboard/addons/budget-planner"
  );
  const app = getAdansApp();

  const access = await app.budget.checkPlannerAccess(session.userId);
  if (!access.entitled) {
    const product = await app.persistence.getProductBySlug(BUDGET_PLANNER_SLUG);
    return (
      <BudgetPlannerView
        entitled={false}
        externalDeliveryUrl={null}
        initialItems={[]}
        addonPrice={product?.price ?? 49000}
      />
    );
  }

  const workspace = await app.budget.getPlannerWorkspace(session.userId);

  return (
    <BudgetPlannerView
      entitled={true}
      externalDeliveryUrl={workspace.externalDeliveryUrl}
      initialItems={workspace.items}
    />
  );
}
