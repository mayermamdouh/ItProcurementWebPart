import {
  DefaultButton,
  DetailsList,
  Dropdown,
  IColumn,
  SelectionMode,
  TextField,
} from "@fluentui/react";
import React, { useEffect, useState } from "react";
import {
  IApprovalHistory,
  IProcurementRequestsStatus,
  IRequestDetails,
  IRequestItem,
} from "../../types/UserTypes";
import {
  getApprovelHistoryStatus,
  getProcurementRequestsStatus,
  getUserRequestApprovalDetails,
  getUserRquestItems,
} from "../../services/UserRequests";
import styles from "../ItProcurement.module.scss";
import { Spinner, SpinnerSize, TooltipHost } from "office-ui-fabric-react";
import { updateApprovelRequest } from "../../services/ManagerRquests";
import RequestInfoDisplay from "../UserComponents/RequestInfoDisplay";
import { spinnerStyles } from "../UserComponents/MyRequests";

const RequestDetails = ({
  openRequestDetails,
  requestDetails,
  requestFromArrovel,
  setRefreshInbox,
  setOpenRequestDetails,
  sp,
  requestFromProcurementData,
  context,
  requestPageUrl,
}: IRequestDetails) => {
  const isApprovalPage = !!requestFromProcurementData && !!requestFromArrovel;

  const [items, setItems] = useState<IRequestItem[]>([]);
  const [approvalHistory, setApprovalHistory] = useState<IApprovalHistory[]>(
    [],
  );
  const [requestStatuses, setRquestStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [approvalStatuses, setApprovelStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [updateApprovel, setUpdateApprovel] = useState({
    historyId: 0,
    statusId: 0,
    statusTitle: "",
    comment: "",
    oldStatusId: 0,
  });
  const [loading, setLoading] = useState(true);

  const request = requestDetails ?? requestFromProcurementData;

  if (!request) {
    return null;
  }

  const getRequestProducts = async () => {
    const items = await getUserRquestItems(
      sp,
      requestFromArrovel?.RequestId ?? request.Id,
    );
    setItems(items ?? []);
  };

  const getRequestApprovalDetails = async () => {
    const history = await getUserRequestApprovalDetails(
      sp,
      requestFromArrovel?.RequestId ?? request.Id,
    );
    setApprovalHistory(history ?? []);
  };

  const getRquestStatus = async () => {
    const statuses = await getProcurementRequestsStatus(sp);
    setRquestStatuses(statuses ?? []);
  };

  const getApprovelStatus = async () => {
    const statuses = await getApprovelHistoryStatus(sp);
    setApprovelStatuses(statuses ?? []);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        await Promise.all([
          getRequestProducts(),
          getRequestApprovalDetails(),
          getRquestStatus(),
          getApprovelStatus(),
        ]);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusProperties = () => {
    const status = requestStatuses.find((s) => s.Title === request.Status);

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

  const columns: IColumn[] = [
    {
      key: "Id",
      name: "ID",
      fieldName: "Id",
      minWidth: 60,
      headerClassName: styles.amountHeader,
      isCollapsible: true,
    },
    {
      key: "Title",
      name: "Title",
      fieldName: "Title",
      minWidth: 150,
      headerClassName: styles.amountHeader,
    },
    {
      key: "Item",
      name: "Item",
      fieldName: "Item",
      minWidth: 150,
      headerClassName: styles.amountHeader,
    },
    {
      key: "Quantity",
      name: "Quantity",
      fieldName: "Quantity",
      minWidth: 100,
      headerClassName: styles.amountHeader,
    },
    {
      key: "UnitPrice",
      name: "Unit Price",
      fieldName: "UnitPrice",
      minWidth: 100,
      headerClassName: styles.amountHeader,
    },
    {
      key: "LineTotal",
      name: "Line Total",
      fieldName: "LineTotal",
      minWidth: 120,
      headerClassName: styles.amountHeader,
    },
  ];

  const approvalColumns: IColumn[] = [
    {
      key: "StepOrder",
      name: "Step",
      fieldName: "StepOrder",
      minWidth: 60,
      headerClassName: styles.amountHeader,
    },
    {
      key: "Role",
      name: "Role",
      fieldName: "Role",
      minWidth: 180,
      headerClassName: styles.amountHeader,
    },
    {
      key: "Approver",
      name: "Approver",
      fieldName: "Approver",
      minWidth: 180,
      headerClassName: styles.amountHeader,
    },
    {
      key: "Status",
      name: "Status",
      fieldName: "Status",
      minWidth: 120,
      headerClassName: styles.amountHeader,
      onRender: (item) => {
        const status = approvalStatuses.find((s) => s.Title === item.Status);

        const canEditCurrentStep =
          requestFromProcurementData?.CurrentApproverId ===
            requestFromArrovel?.ApprovelId &&
          item.StepOrder === requestFromProcurementData?.CurrentStep;

        return canEditCurrentStep ? (
          <Dropdown
            selectedKey={
              updateApprovel.historyId === item.Id
                ? updateApprovel.statusId
                : item.StatusId
            }
            onChange={(_, option) => {
              setUpdateApprovel((prev) => ({
                ...prev,
                statusId: Number(option?.key),
                statusTitle: String(option?.text ?? ""),
                historyId: item.Id,
                oldStatusId: item.StatusId,
              }));
            }}
            styles={{
              title: {
                borderRadius: "8px",
                minHeight: "36px",
                border: "1px solid #d1d5db",
              },
            }}
            options={approvalStatuses
              .filter(
                (item) => item.Title !== "Waiting" && item.Title !== "Pending",
              )
              .map((status) => ({
                key: status.Id,
                text: status.Title,
              }))}
          />
        ) : (
          <span
            style={{
              backgroundColor: status?.BackgroundColor ?? "#E5E7EB",
              color: status?.TextColor ?? "#374151",
              padding: "4px 10px",
              borderRadius: "12px",
              fontWeight: 600,
              display: "inline-block",
            }}
          >
            {item.Status}
          </span>
        );
      },
    },
    {
      key: "Comment",
      name: "Comment",
      fieldName: "Comment",
      minWidth: 240,
      headerClassName: styles.amountHeader,
      onRender: (item) => {
        const canEditCurrentStep =
          requestFromProcurementData?.CurrentApproverId ===
            requestFromArrovel?.ApprovelId &&
          item.StepOrder === requestFromProcurementData?.CurrentStep;

        return canEditCurrentStep ? (
          <TextField
            styles={{
              fieldGroup: {
                borderRadius: "8px",
                border: "1px solid #d1d5db",
              },
            }}
            multiline
            rows={2}
            defaultValue={item.Comment ?? ""}
            value={updateApprovel.comment}
            onChange={(_, value) =>
              setUpdateApprovel((prev) => ({
                ...prev,
                comment: value ?? "",
              }))
            }
          />
        ) : (
          <TooltipHost content={item.Comment}>
            <div
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "250px",
                borderRadius: "8px",
              }}
            >
              {item.Comment}
            </div>
          </TooltipHost>
        );
      },
    },
  ];

  const handleApprovalAction = async () => {
    try {
      setLoading(true);
      const requestApprovedStatusId = requestStatuses.find(
        (item) => item.Title === "Approved",
      );

      const requestRejectedStatusId = requestStatuses.find(
        (item) => item.Title === "Rejected",
      );

      const maxHistoryStepOrders =
        approvalHistory.length > 0
          ? Math.max(...approvalHistory.map((item) => item.StepOrder))
          : 0;

      const nextApproval = approvalHistory.find(
        (item) => item.StepOrder === request.CurrentStep + 1,
      );
      const nextApproverId = nextApproval?.ApproverId;

      if (updateApprovel.statusTitle === "Rejected") {
        await updateApprovelRequest(
          sp,
          {
            ...updateApprovel,
            requestId: request.Id,
            CurrentStep: request.CurrentStep,
            nextApproverId,
          },
          context,
          requestPageUrl!,
          undefined,
          false,
          true,
          requestRejectedStatusId?.Id,
        );
        setRefreshInbox?.((prev) => !prev);
        setOpenRequestDetails(false);
      } else if (
        // if this last one should make approve
        request?.CurrentStep === maxHistoryStepOrders &&
        updateApprovel.statusTitle !== "Rejected"
      ) {
        await updateApprovelRequest(
          sp,
          {
            ...updateApprovel,
            requestId: request?.Id,
            CurrentStep: request.CurrentStep,
            nextApproverId,
          },
          context,
          requestPageUrl!,
          requestApprovedStatusId?.Id,
          true,
        );
        setRefreshInbox?.((prev) => !prev);
        setOpenRequestDetails(false);
      } else if (
        // if not the last approvel and not make rejected
        request?.CurrentStep !== maxHistoryStepOrders &&
        updateApprovel.statusTitle !== "Rejected"
      ) {
        const pendingApprovalHistoryStatusId = approvalStatuses.find(
          (s) => s.Title === "Pending",
        )?.Id;

        await updateApprovelRequest(
          sp,
          {
            ...updateApprovel,
            requestId: request.Id,
            CurrentStep: request.CurrentStep,
            nextApproverId,
          },
          context,
          requestPageUrl!,
          undefined,
          false,
          undefined,
          undefined,
          pendingApprovalHistoryStatusId,
        );
        setRefreshInbox?.((prev) => !prev);
        setOpenRequestDetails(false);
      }
    } catch (e) {
      console.error("Error in handleApprovalAction:", e);
    } finally {
      setLoading(false);
    }
  };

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
      {loading ? (
        <div
          style={{
            marginTop: "20px",
          }}
        >
          <Spinner size={SpinnerSize.large} styles={spinnerStyles} />
        </div>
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
            styles={{
              root: {
                marginTop: "20px",
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
              },
              headerWrapper: {
                backgroundColor: "#f8fafc",
                borderBottom: "1px solid #e5e7eb",
              },
              contentWrapper: {
                backgroundColor: "#fff",
              },
            }}
          />

          <div className={styles.ItemDetailsDiv}>Approval Details </div>
          <DetailsList
            items={approvalHistory}
            columns={approvalColumns}
            selectionMode={SelectionMode.none}
            styles={{
              root: {
                marginTop: "20px",
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
              },
              headerWrapper: {
                backgroundColor: "#f8fafc",
                borderBottom: "1px solid #e5e7eb",
              },
              contentWrapper: {
                backgroundColor: "#fff",
              },
            }}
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
