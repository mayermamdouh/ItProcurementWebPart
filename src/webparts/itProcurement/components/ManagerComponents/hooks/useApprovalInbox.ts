import { useCallback, useEffect, useState } from "react";
import {
  getUserDataFromSharepoint,
  UserApprovelRequests,
} from "../../../services/ManagerRquests";

import { IApprovalRequest } from "../../../types/ManagerTypes";
import {
  IUserRequest,
} from "../../../types/UserTypes";
import { useAppContext } from "../../contexts/AppContext";
import { getSingleRequest } from "../../../services/requestQueries";


export const useApprovalInbox = () => {
  const { sp, userDisplayEmail } = useAppContext();
  const [loading, setLoading] = useState(true);

  const [refreshInbox, setRefreshInbox] = useState(false);
  const [approvalRequests, setApprovalRequests] = useState<IApprovalRequest[]>(
    [],
  );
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
  }, [sp, userDisplayEmail]);



  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      await loadApprovalRequests();
    } catch (e) {
      console.error(e);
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

    setRefreshInbox,
    reloadInbox: loadData,
  };
};
