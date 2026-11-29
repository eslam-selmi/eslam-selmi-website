import { lazy, type ComponentType } from "react";
/** Tool id -> component. A registry entry may only be "ready" if it appears here (checked by a test). */
export const IMPLEMENTED: Record<string, ComponentType> = {
  t1: lazy(() => import("./DiagnoseTool")),
  t7: lazy(() => import("./KpiDesigner")),
  t18: lazy(() => import("./TurnoverCost")),
  t38: lazy(() => import("./PricingCalculator")),
  t27: lazy(() => import("./MixPlanner")),
  t15: lazy(() => import("./ImpactPlanner")),
  t8: lazy(() => import("./GoalChecker")),
  t10: lazy(() => import("./BalancedScorecard")),
  t11: lazy(() => import("./WeightedScore")),
  t25: lazy(() => import("./ProgramSchedule")),
  t31: lazy(() => import("./PriorityMatrix")),
  t12: lazy(() => import("./KpiTracker")),
  t13: lazy(() => import("./MonthlyReport")),
  t21: lazy(() => import("./SessionPlanner")),
  t2: lazy(() => import("./BemFinder")),
  t26: lazy(() => import("./IdpPlanner")),
  t28: lazy(() => import("./GrowGuide")),
  t29: lazy(() => import("./OneOnOne")),
  t30: lazy(() => import("./First90")),
  t14: lazy(() => import("./RoiCalculator")),
};
