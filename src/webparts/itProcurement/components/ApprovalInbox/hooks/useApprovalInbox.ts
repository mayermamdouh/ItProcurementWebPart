import { useCallback, useEffect, useState } from "react";
import {
  getUserDataFromSharepoint,
  UserApprovelRequests,
} from "../../../services/ManagerRquests";

import { IApprovalRequest } from "../../../types/ManagerTypes";
import { IApprovalHistory, IUserRequest } from "../../../types/UserTypes";
import { useAppContext } from "../../contexts/AppContext";
import {
  getSingleRequest,
  getUserRequestApprovalDetails,
} from "../../../services/requestQueries";
import { useError } from "../../contexts/ErrorContext";

export const useApprovalInbox = () => {
  const { sp, userDisplayEmail } = useAppContext();
  const [loading, setLoading] = useState(true);
  const { setError } = useError();

  const [refreshInbox, setRefreshInbox] = useState(false);
  const [approvalRequests, setApprovalRequests] = useState<IApprovalRequest[]>(
    [],
  );
  const [approvalHistoryMap, setApprovalHistoryMap] = useState<
    Record<number, IApprovalHistory[]>
  >({});

  const [requestsFromProcurement, setRequestsFromProcurement] = useState<
    IUserRequest[]
  >([]);

  const loadApprovalRequests = useCallback(async () => {
    const user = await getUserDataFromSharepoint(sp, userDisplayEmail);

    if (!user) return;
    const requests = await UserApprovelRequests(sp, user.Id);
    setApprovalRequests(requests);

    if (requests.length === 0) {
      setRequestsFromProcurement([]);
      return;
    }

    const procurementRequests = await Promise.all(
      requests.map((item) => getSingleRequest(sp, item.RequestId)),
    );
    setRequestsFromProcurement(procurementRequests);

    const histories = await Promise.all(
      requests.map(async (item) => ({
        requestId: item.RequestId,
        history: await getUserRequestApprovalDetails(sp, item.RequestId),
      })),
    );

    const historyMap: Record<number, IApprovalHistory[]> = {};

    histories.forEach((item) => {
      historyMap[item.requestId] = item.history;
    });

    setApprovalHistoryMap(historyMap);
  }, [sp, userDisplayEmail]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      await loadApprovalRequests();
    } catch (e) {
      console.error(e);
      setError("Failed to load approval requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [loadApprovalRequests]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshInbox]);

  return {
    loading,
    approvalRequests,
    requestsFromProcurement,
    approvalHistoryMap,
    setRefreshInbox,
    reloadInbox: loadData,
  };
};
