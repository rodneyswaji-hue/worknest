import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { LeaveBalance, LeaveRequest, PaginatedResponse } from "@/types";

export function useLeaveBalances() {
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<LeaveBalance[]>("/dashboard/balances");
      setBalances(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { balances, loading, refetch: fetch };
}

export function useLeaveRequests(params?: Record<string, string | number>) {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });
  const [loading, setLoading] = useState(true);
  const paramsKey = JSON.stringify(params ?? {});

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<PaginatedResponse<LeaveRequest>>(
        "/leave-requests",
        { params }
      );
      setRequests(data.data);
      setMeta(data.meta);
    } finally {
      setLoading(false);
    }
  }, [paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetch(); }, [fetch]);

  return { requests, meta, loading, refetch: fetch };
}
