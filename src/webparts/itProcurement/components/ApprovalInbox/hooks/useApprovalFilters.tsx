import { useMemo, useState } from "react";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { statusOptionsApprovalInbox } from "../../SharedComponents/constants/MyRequestConstants";
import { useLookupContext } from "../../contexts/LookupContext";

export const useApprovalFilters = (approvalRequests: IApprovalRequest[]) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();
  const { approvalStatusesByCode } = useLookupContext();

  const filteredRequests = useMemo(() => {
    return approvalRequests.filter((request) => {
      const matchesStatus =
        selectedStatus === "All" ||
        request.Status === approvalStatusesByCode[selectedStatus]?.Id;

      const actionDate = request.ActionDate
        ? new Date(request.ActionDate)
        : undefined;

      const matchesFromDate =
        !fromDate || (actionDate && actionDate >= fromDate);

      const matchesToDate = !toDate || (actionDate && actionDate <= toDate);

      return matchesStatus && matchesFromDate && matchesToDate;
    });
  }, [approvalRequests, selectedStatus, fromDate, toDate]);

  const handleResetFilters = () => {
    setSelectedStatus("All");
    setFromDate(undefined);
    setToDate(undefined);
  };

  return {
    filteredRequests,
    selectedStatus,
    setSelectedStatus,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    statusOptionsApprovalInbox,
    handleResetFilters,
  };
};
