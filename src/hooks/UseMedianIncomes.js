import { useEffect, useState } from "react";
import { fetchMedianIncomes } from "../api/searchForm";

// 가구원 수가 바뀔 때마다 기준 중위소득을 가져온다. 아직 불러오는 중이거나 실패했으면 null.
export default function useMedianIncomes(householdSize) {
  const [loaded, setLoaded] = useState({ size: null, incomes: null });

  useEffect(() => {
    let cancelled = false;
    fetchMedianIncomes(householdSize).then((incomes) => {
      if (!cancelled) setLoaded({ size: householdSize, incomes });
    });
    return () => {
      cancelled = true;
    };
  }, [householdSize]);

  return loaded.size === householdSize ? loaded.incomes : null;
}
