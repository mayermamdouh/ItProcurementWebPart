import { DefaultButton, DetailsList, SelectionMode } from "@fluentui/react";
import { useRequestDetails } from "./hooks/useRequestDetails";
import React, { useState } from "react";
import { getRequestItemsColumns } from "./columns/requestItemsColumns";
import { getApprovalHistoryColumns } from "./columns/approvalHistoryColumns";
import { IRequestDetails } from "../../types/UserTypes";

import styles from "../ItProcurement.module.scss";

import RequestInfoDisplay from "../UserComponents/RequestInfoDisplay";
import LoadingView from "../SharedComponents/LoadingView";
import { useApprovalAction } from "./hooks/useApprovalAction";
import { detailsListStyles } from "../SharedComponents/RequestsTable.styles";
import { useAppContext } from "../contexts/AppContext";
import { useLookupContext } from "../contexts/LookupContext";

const RequestDetails = ({
  openRequestDetails,
  requestDetails,
  requestFromArrovel,
  setRefreshInbox,
  setOpenRequestDetails,
  requestFromProcurementData,
}: IRequestDetails) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const { procurementStatuses, approvalStatuses } = useLookupContext();
  const isApprovalPage = !!requestFromProcurementData && !!requestFromArrovel;

  const [updateApprovel, setUpdateApprovel] = useState({
    historyId: 0,
    statusId: 0,
    statusTitle: "",
    comment: "",
    oldStatusId: 0,
  });
  const request = requestDetails ?? requestFromProcurementData;
  if (!request) {
    return null;
  }

  const {
    items,
    approvalHistory,
    loading,
  } = useRequestDetails({
    sp,
    request,
    requestId: requestFromArrovel?.RequestId,
  });

  const { handleApprovalAction, saving } = useApprovalAction({
    sp,
    context,
    requestPageUrl: requestPageUrl!,
    request,
    approvalHistory,
    updateApprovel,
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
        {request.Status}
      </span>
    );
  };

  const columns = getRequestItemsColumns();

  const approvalColumns = getApprovalHistoryColumns({
    approvalStatuses,
    requestFromProcurementData,
    requestFromArrovel,
    updateApprovel,
    setUpdateApprovel,
  });

  const isReject = updateApprovel?.statusTitle === "Rejected";

  const isDisabled =
    !updateApprovel.historyId ||
    !updateApprovel.statusId ||
    updateApprovel.statusId === updateApprovel.oldStatusId ||
    updateApprovel?.statusTitle === "Waiting" ||
    (isReject && !updateApprovel.comment.trim());

  return openRequestDetails ? (
    <>
      {" "}
      {loading || saving ? (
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
          {isApprovalPage && (
            <div className={styles.createRequestButton}>
              <DefaultButton
                style={{
                  flex: 1,
                }}
                className={styles.button}
                text="Cancel"
                onClick={() => setOpenRequestDetails(false)}
              />

              <DefaultButton
                style={{
                  flex: 1,
                  cursor: isDisabled ? "not-allowed" : "pointer",
                }}
                disabled={isDisabled}
                className={`${styles.button} ${!isDisabled ? styles.activeButton : styles.disabledButton}`}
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
