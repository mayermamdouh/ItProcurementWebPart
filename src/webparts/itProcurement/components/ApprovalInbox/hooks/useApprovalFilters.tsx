import { useMemo, useState } from "react";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { statusOptions } from "../../SharedComponents/constants/MyRequestConstants";

export const useApprovalFilters = (approvalRequests: IApprovalRequest[]) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();

  const filteredRequests = useMemo(() => {
    return approvalRequests.filter((request) => {
      const matchesStatus =
        selectedStatus === "All" ||
        approvalRequests[request.Status]?.Title === selectedStatus;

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
    statusOptions,
    handleResetFilters,
  };
};
