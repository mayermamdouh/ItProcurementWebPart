import { DefaultButton, DetailsList, SelectionMode } from "@fluentui/react";
import { useRequestDetails } from "./hooks/useRequestDetails";
import React, { useState } from "react";
import { getRequestItemsColumns } from "./columns/requestItemsColumns";
import { getApprovalHistoryColumns } from "./columns/approvalHistoryColumns";
import {
  IComment,
  IRequestDetails,
  IUpdateApproval,
} from "../../types/UserTypes";

import styles from "./RequestDetails.module.scss";
import styleButton from "../SharedComponents/styles/Buttons.module.scss";
import RequestInfoDisplay from "../UserComponents/RequestInfoDisplay/RequestInfoDisplay";
import LoadingView from "../SharedComponents/components/LoadingView";
import { useRequestDetailsApprovalAction } from "./hooks/useRequestDetailsApprovalAction";
import { detailsListStyles } from "../SharedComponents/RequestsTable.styles";
import { useAppContext } from "../contexts/AppContext";
import { useLookupContext } from "../contexts/LookupContext";
import CommentsDialog from "../SharedComponents/components/CommentDialog/CommentsDialog";

const RequestDetails = ({
  openRequestDetails,
  requestDetails,
  requestFromArrovel,
  setRefreshInbox,
  setOpenRequestDetails,
  requestFromProcurementData,
}: IRequestDetails) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const { procurementStatuses, approvalStatuses, approvalStatusesByCode } = useLookupContext();
  const isApprovalPage = !!requestFromProcurementData && !!requestFromArrovel;
  const [selectedComments, setSelectedComments] = useState<IComment[]>([]);
  const [isCommentsDialogOpen, setIsCommentsDialogOpen] = useState(false);
  const [updateApproval, setUpdateApproval] = useState<IUpdateApproval>({
    historyId: 0,
    statusId: 0,
    comment: "",
    oldStatusId: 0,
    returnToId: 0,
    returnToName: "",
    returnToStep: 0,
    returnToHistoryId: 0,
  });

  const request = requestDetails ?? requestFromProcurementData;
  if (!request) {
    return null;
  }

  const { items, approvalHistory, loading } = useRequestDetails({
    sp,
    request,
    requestId: requestFromArrovel?.RequestId,
  });

  const { handleApprovalAction, saving } = useRequestDetailsApprovalAction({
    sp,
    context,
    requestPageUrl: requestPageUrl!,
    request,
    approvalHistory,
    updateApproval,
    setRefreshInbox,
    setOpenRequestDetails,
  });

  const getStatusProperties = () => {
    const status = procurementStatuses[request.Status];

    return (
      <span
        style={{
          backgroundColor: status?.BackgroundColor,
          color: status?.TextColor,
          padding: "4px 10px",
          borderRadius: "12px",
          fontWeight: 600,
          display: "inline-block",
        }}
      >
        {status.Title}
      </span>
    );
  };

  const columns = getRequestItemsColumns();

  const approvalColumns = getApprovalHistoryColumns({
    approvalHistory,
    approvalStatuses,
    approvalStatusesByCode,
    requestFromProcurementData,
    requestFromArrovel,
    updateApproval,
    setUpdateApproval,
    setSelectedComments,
    setIsCommentsDialogOpen,
  });
const isReject = updateApproval.statusId === approvalStatusesByCode.REJECTED.Id;

const isReturned =
  updateApproval.statusId === approvalStatusesByCode.RETURNED.Id;

const isDisabled =
  !updateApproval.historyId ||
  !updateApproval.statusId ||
  updateApproval.statusId === updateApproval.oldStatusId ||
  updateApproval.statusId === approvalStatusesByCode.WAITING.Id ||
  (isReject && !updateApproval.comment.trim()) ||
  (isReturned &&
    (!updateApproval.comment.trim() || !updateApproval.returnToId));
  return openRequestDetails ? (
    <>
      {" "}
      {loading || saving  ? (
        <LoadingView />
      ) : (
        <div className={styles.requestDetails}>
          <RequestInfoDisplay
            request={request}
            approvalHistory={approvalHistory}
            getStatusProperties={getStatusProperties}
          />
          <div className={styles.ItemDetailsDiv}>Items Details </div>
          <DetailsList
            items={items}
            columns={columns}
            selectionMode={SelectionMode.none}
            styles={detailsListStyles}
          />

          <div className={styles.ItemDetailsDiv}>Approval Details </div>
          <DetailsList
            items={approvalHistory}
            columns={approvalColumns}
            selectionMode={SelectionMode.none}
            styles={detailsListStyles}
          />

          <CommentsDialog
            isOpen={isCommentsDialogOpen}
            comments={selectedComments}
            onDismiss={() => setIsCommentsDialogOpen(false)}
          />
          {isApprovalPage && (
            <div className={styles.createRequestButton}>
              <DefaultButton
                style={{
                  flex: 1,
                }}
                className={styleButton.button}
                text="Cancel"
                onClick={() => setOpenRequestDetails(false)}
              />

              <DefaultButton
                style={{
                  flex: 1,
                  cursor: isDisabled ? "not-allowed" : "pointer",
                }}
                disabled={isDisabled}
                className={`${styleButton.button} ${!isDisabled ? styleButton.activeButton : styleButton.disabledButton}`}
                text="Save"
                onClick={handleApprovalAction}
              />
            </div>
          )}
        </div>
      )}
    </>
  ) : null;
};

export default RequestDetails;
