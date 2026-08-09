import { useEffect, useState } from "react";
import { getCampaigns } from "../api/adminApi";

export default function useCampaigns() {
  const [campaigns, setCampaigns] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadCampaigns = async () => {
    try {
      setLoading(true);

      const res = await getCampaigns();
      console.log(res.data);
      console.log(Array.isArray(res.data));
      setCampaigns(res.data.campaigns);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  return {
    campaigns,

    loading,

    error,

    refresh: loadCampaigns,
  };
}
