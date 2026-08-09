import { useEffect, useState } from "react";

import { getCampaignDispatches } from "../api/adminApi";

export default function useDispatches(campaignId, filters) {
  const [dispatches, setDispatches] = useState([]);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!campaignId) return;

    async function load() {
      setLoading(true);

      const res = await getCampaignDispatches(campaignId, filters);

      setDispatches(res.data.records);

      setTotal(res.data.total);

      setLoading(false);
    }

    load();
  }, [campaignId, filters]);

  return {
    dispatches,

    total,

    loading,
  };
}
