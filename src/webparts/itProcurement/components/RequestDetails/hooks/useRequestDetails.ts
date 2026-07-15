import { useEffect, useState } from "react";
import {
  IApprovalHistory,
  IRequestItem,
  IUseRequestDetailsProps,
} from "../../../types/UserTypes";
import {
  getUserRequestApprovalDetails,
  getUserRquestItems,
} from "../../../services/requestQueries";

import { useLookupContext } from "../../contexts/LookupContext";
import { useError } from "../../contexts/ErrorContext";

export const useRequestDetails = ({
  sp,
  request,
  requestId,
}: IUseRequestDetailsProps) => {
  const { procurementStatuses, approvalStatuses } = useLookupContext();
  const { setError } = useError();
  const [items, setItems] = useState<IRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvalHistory, setApprovalHistory] = useState<IApprovalHistory[]>(
    [],
  );

  const getRequestProducts = async () => {
    if (!request) return;
    const data = await getUserRquestItems(sp, requestId ?? request.Id);
    setItems(data ?? []);
  };

  const getRequestApprovalDetails = async () => {
    if (!request) return;

    const history = await getUserRequestApprovalDetails(
      sp,
      requestId ?? request.Id,
    );
    setApprovalHistory(history ?? []);
  };

  const reloadRequestDetails = async () => {
    setLoading(true);

    try {
      await Promise.all([getRequestProducts(), getRequestApprovalDetails()]);
    } catch (error) {
      console.error("Error loading request details", error);
      setError("Failed to load request details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!request) return;
    reloadRequestDetails();
  }, [request?.Id]);

  return {
    items,
    approvalHistory,
    procurementStatuses,
    approvalStatuses,
    loading,
    reloadRequestDetails,
  };
};
