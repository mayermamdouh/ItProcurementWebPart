import { DetailsList, SelectionMode } from "@fluentui/react";
import React, { useEffect, useMemo, useState } from "react";
import { IMyRequests, IUserRequest } from "../../../types/UserTypes";
import { getMyRequestsColumns } from "./columns/myRequestsColumns";
import { statusOptions } from "../../SharedComponents/constants/MyRequestConstants";
import useMyRequests from "./hooks/useMyRequests";
import useRequestFilters from "./hooks/useRequestFilters";
import RequestFilters from "./components/RequestFilters/RequestFilters";
import RequestDetailsView from "./components/RequestDetailsView";
import LoadingView from "../../SharedComponents/components/LoadingView";
import EmptyView from "../../SharedComponents/components/EmptyView";
import { detailsListStyles } from "../../SharedComponents/RequestsTable.styles";
import { useLookupContext } from "../../contexts/LookupContext";

const MyRequests = ({
  setActiveView,
  refreshRequests,
  setChoosenItem,
  choosenItem,
  setRefreshRequests,
  getRequestIdSendEmail,
  clearRequestId,
}: IMyRequests) => {
  const { loading, requests, statuses } = useMyRequests({
    refreshRequests,
  });
  const { procurementStatusesByCode, businessUnitsMap } =
    useLookupContext();

  const {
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
  } = useRequestFilters({
    requests,
  });
  const [openRequestDetails, setOpenRequestDetails] = useState<boolean>(false);

  const handleShowRequestDetails = (item: IUserRequest) => {
    setChoosenItem(item);
    if (item.Status === procurementStatusesByCode.DRAFT.Id) {
      setActiveView("CreateRequest");
      setRefreshRequests(false);
    } else {
      setOpenRequestDetails(true);
    }
  };

useEffect(() => {
  

  if (!getRequestIdSendEmail || requests.length === 0) return;

  const request = requests.find((item) => item.Id === getRequestIdSendEmail);

  if (request) {
    handleShowRequestDetails(request);

    const url = new URL(window.location.href);
    url.searchParams.delete("requestIdView");
    window.history.replaceState({}, "", url.toString());

    clearRequestId();
  }
}, [ getRequestIdSendEmail, requests]);

  const columns = useMemo(
    () => getMyRequestsColumns(statuses, businessUnitsMap),
    [statuses, businessUnitsMap],
  );

  return (
    <div>
      {loading  ? (
        <LoadingView />
      ) : requests.length > 0 ? (
        <>
          {!openRequestDetails && (
            <>
              <RequestFilters
                searchTitle={searchTitle}
                setSearchTitle={setSearchTitle}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                fromDate={fromDate}
                setFromDate={setFromDate}
                toDate={toDate}
                setToDate={setToDate}
                statusOptions={statusOptions}
                onReset={handleResetFilters}
              />
              {requests.length > 0 && filteredRequests.length === 0 ? (
                <EmptyView message="No requests found for the applied filters" />
              ) : (
                <DetailsList
                  items={filteredRequests}
                  columns={columns}
                  selectionMode={SelectionMode.none}
                  onItemInvoked={(item) => {
                    handleShowRequestDetails(item);
                  }}
                  styles={detailsListStyles}
                />
              )}
            </>
          )}
          {choosenItem && openRequestDetails && (
            <RequestDetailsView
              requestDetails={choosenItem}
              openRequestDetails={openRequestDetails}
              setOpenRequestDetails={setOpenRequestDetails}
            />
          )}
        </>
      ) : (
        <EmptyView message="You have no requests yet." />
      )}
    </div>
  );
};

export default MyRequests;
