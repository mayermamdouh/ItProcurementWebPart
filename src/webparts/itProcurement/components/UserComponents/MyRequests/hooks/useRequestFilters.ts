import { useMemo, useState } from "react";
import { IUserRequest } from "../../../../types/UserTypes";

interface IUseRequestFilters {
  requests: IUserRequest[];
}

const useRequestFilters = ({ requests }: IUseRequestFilters) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [searchTitle, setSearchTitle] = useState("");
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus =
        selectedStatus === "All" || request.Status === selectedStatus;

      const matchesTitle =
        searchTitle.trim() === "" ||
        request.Title.toLowerCase().includes(searchTitle.toLowerCase());

      const requestDate = request.RequestDate
        ? new Date(request.RequestDate)
        : undefined;

      const matchesFromDate =
        !fromDate || (requestDate && requestDate >= fromDate);

      const matchesToDate = !toDate || (requestDate && requestDate <= toDate);

      return matchesStatus && matchesTitle && matchesFromDate && matchesToDate;
    });
  }, [requests, selectedStatus, searchTitle, fromDate, toDate]);

  const handleResetFilters = () => {
    setSelectedStatus("All");
    setSearchTitle("");
    setFromDate(undefined);
    setToDate(undefined);
  };

  return {
    filteredRequests,
    selectedStatus,
    setSelectedStatus,
    searchTitle,
    setSearchTitle,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    handleResetFilters,
  };
};

export default useRequestFilters;
