import React, { useEffect, useState } from "react";
import { IApprovalRequest, IApprovelInbox } from "../../types/ManagerTypes";
import { DefaultButton, DetailsList, SelectionMode } from "@fluentui/react";
import { IComment, IUserRequest } from "../../types/UserTypes";
import RequestDetails from "../RequestDetails/RequestDetails";
import styles from "./ApprovalInbox.module.scss";
import buttomStyle from "../SharedComponents/styles/Buttons.module.scss";
import LoadingView from "../SharedComponents/components/LoadingView";
import { useApprovalInbox } from "./hooks/useApprovalInbox";
import { useApprovalEditing } from "./hooks/useApprovalEditing";
import { getApprovalInboxColumns } from "./columns/approvalInboxColumns";
import { useApprovalInboxAction } from "./hooks/useApprovalInboxAction";
import { useApprovalFilters } from "./hooks/useApprovalFilters";
import ApprovalInboxFilters from "./components/ApprovalInboxFilters/ApprovalInboxFilters";
import { detailsListStyles } from "../SharedComponents/RequestsTable.styles";
import { useAppContext } from "../contexts/AppContext";
import { getSingleRequest } from "../../services/requestQueries";
import { useLookupContext } from "../contexts/LookupContext";
import CommentsDialog from "../SharedComponents/components/CommentDialog/CommentsDialog";
import { useError } from "../contexts/ErrorContext";

const ApprovalInbox = ({
  getRequestUserIdSendEmail,
  clearRequestId,
}: IApprovelInbox) => {
  const { sp } = useAppContext();
  const { approvalStatuses, approvalStatusesByCode } = useLookupContext();
  const { setError } = useError();
  const [openRequestDetails, setOpenRequestDetails] = useState<boolean>(false);
  const [choosenItem, setChoosenItem] = useState<IApprovalRequest | null>(null);
  const [requestData, setRequestData] = useState<IUserRequest>();
  const [noPermission, setNoPermission] = useState(false);
  const [selectedComments, setSelectedComments] = useState<IComment[]>([]);
  const [isCommentsDialogOpen, setIsCommentsDialogOpen] = useState(false);

  const {
    loading,
    approvalRequests: approvelRequests,
    requestsFromProcurement,
    approvalHistoryMap,
    setRefreshInbox,
    reloadInbox,
  } = useApprovalInbox();

  const {
    filteredRequests,
    selectedStatus,
    setSelectedStatus,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    statusOptionsApprovalInbox,
    handleResetFilters,
  } = useApprovalFilters(approvelRequests);

  const {
    editingRowId,
    updateApproval,
    setUpdateApproval,
    handleEdit,
    handleCancel,
    isDisabled,
    setEditingRowId,
  } = useApprovalEditing();

  const { saving, handleApprovalAction } = useApprovalInboxAction({
    approvalHistoryMap,
    updateApproval,
    reloadInbox,
    setRefreshInbox,
    setEditingRowId,
    handleCancel,
  });

  const columns = getApprovalInboxColumns({
    approvalStatuses,
    approvalStatusesByCode,
    requestsFromProcurement: requestsFromProcurement ?? [],
    editingRowId,
    updateApproval,
    setUpdateApproval,
    handleEdit,
    handleCancel,
    handleApprovalAction,
    isDisabled,
    approvalHistoryMap,
    setSelectedComments,
    setIsCommentsDialogOpen,
  });

  const handleShowRequestDetails = async (item: IApprovalRequest) => {
    try {
      setChoosenItem(item);

      const requestData = await getSingleRequest(sp, item.RequestId);

      setRequestData(requestData);
      setOpenRequestDetails(true);
    } catch (error) {
      console.error("Failed to load request details:", error);
      setError("Failed to load request details. Please try again.");
    }
  };

  useEffect(() => {
    if (!getRequestUserIdSendEmail || approvelRequests.length === 0) return;

    const request = approvelRequests.find(
      (item) => item.RequestId === getRequestUserIdSendEmail,
    );

    if (request) {
      handleShowRequestDetails(request);
      const url = new URL(window.location.href);
      url.searchParams.delete("requestId");
      window.history.replaceState({}, "", url.toString());
      clearRequestId();
    } else {
      setNoPermission(true);
    }
  }, [getRequestUserIdSendEmail, approvelRequests]);

  const handleClearPermission = () => {
    setNoPermission(false);

    const url = new URL(window.location.href);
    url.searchParams.delete("requestId");
    window.history.replaceState({}, "", url.toString());

    clearRequestId();
  };

  return (
    <>
      {loading || saving ? (
        <LoadingView />
      ) : noPermission ? (
        <>
          <p className={styles.emptyMessage}>
            You don't have permission to view this request.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
            }}
          >
            <DefaultButton
              className={buttomStyle.button}
              text="Back"
              onClick={handleClearPermission}
            />
          </div>
        </>
      ) : (
        <div>
          {" "}
          {!openRequestDetails &&
            (approvelRequests.length > 0 ? (
              <>
                <ApprovalInboxFilters
                  selectedStatus={selectedStatus}
                  setSelectedStatus={setSelectedStatus}
                  fromDate={fromDate}
                  setFromDate={setFromDate}
                  toDate={toDate}
                  setToDate={setToDate}
                  statusOptions={statusOptionsApprovalInbox}
                  handleResetFilters={handleResetFilters}
                />

                {filteredRequests.length > 0 ? (
                  <DetailsList
                    items={filteredRequests}
                    columns={columns}
                    selectionMode={SelectionMode.none}
                    onItemInvoked={handleShowRequestDetails}
                    styles={detailsListStyles}
                  />
                ) : (
                  <div className={styles.emptyMessage}>
                    No requests found for the selected criteria.
                  </div>
                )}

                <CommentsDialog
                  isOpen={isCommentsDialogOpen}
                  comments={selectedComments}
                  onDismiss={() => setIsCommentsDialogOpen(false)}
                />
              </>
            ) : (
              <p className={styles.emptyMessage}>
                No approval requests found for you.
              </p>
            ))}
          {choosenItem && openRequestDetails && (
            <>
              <RequestDetails
                openRequestDetails={openRequestDetails}
                requestFromArrovel={choosenItem}
                setRefreshInbox={setRefreshInbox}
                setOpenRequestDetails={setOpenRequestDetails}
                requestFromProcurementData={requestData}
              />
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ApprovalInbox;
