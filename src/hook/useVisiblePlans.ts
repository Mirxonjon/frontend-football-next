"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import FT_API from "@/api/api";
import { tokens } from "@/api/tokens";
import type { SubscriptionPlan } from "@/store/plans/plansSlice";

/**
 * The tariffs to show, shortest first. The free trial is given once: a coach who has had it
 * does not see its card (the server refuses a second one anyway).
 */
export function useVisiblePlans(): SubscriptionPlan[] {
  const all = useSelector(
    (state: any) => (state.plans?.list ?? []) as SubscriptionPlan[]
  );
  const [hideTrial, setHideTrial] = useState(false);

  useEffect(() => {
    if (!tokens.access) return;
    setHideTrial(true); // until the answer, so the card does not appear and vanish
    // `background`: an ended session must not throw a reader of a public page to /login
    FT_API.get("subscriptions/me", { background: true })
      .then(({ data }) =>
        setHideTrial(
          [...data.data.active, ...data.data.history].some(
            (x) => x.subscriptionsPlan && !(x.subscriptionsPlan.basePrice > 0)
          )
        )
      )
      .catch(() => setHideTrial(false));
  }, []);

  return useMemo(
    () =>
      all
        .filter((p) => !hideTrial || p.basePrice > 0)
        .sort((a, b) => a.durationDays - b.durationDays),
    [all, hideTrial]
  );
}
