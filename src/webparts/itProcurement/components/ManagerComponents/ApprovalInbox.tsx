import React, { useEffect, useState } from "react";
import {
  getUserDataFromSharepoint,
  updateApprovelRequest,
  UserApprovelRequests,
} from "../../services/ManagerRquests";
import { IApprovalRequest, IApprovelInbox } from "../../types/ManagerTypes";
import {
  DefaultButton,
  DetailsList,
  IColumn,
  SelectionMode,
} from "@fluentui/react";
import { Spinner, SpinnerSize } from "@fluentui/react/lib/Spinner";
import {
  IApprovalHistory,
  IProcurementRequestsStatus,
  IUserInfo,
  IUserRequest,
} from "../../types/UserTypes";
import RequestDetails from "../SharedComponents/RequestDetails";
import styles from "../ItProcurement.module.scss";
import {
  getApprovelHistoryStatus,
  getProcurementRequestsStatus,
  getSingleRequest,
  getUserRequestApprovalDetails,
} from "../../services/UserRequests";
import { TooltipHost } from "office-ui-fabric-react/lib/components/Tooltip/TooltipHost";
import { spinnerStyles } from "../UserComponents/MyRequests";
import { Dropdown } from "office-ui-fabric-react/lib/components/Dropdown/Dropdown";
import { TextField } from "office-ui-fabric-react/lib/components/TextField/TextField";
import { PrimaryButton } from "office-ui-fabric-react/lib/components/Button/PrimaryButton/PrimaryButton";
import { set } from "@microsoft/sp-lodash-subset/lib/index";

const ApprovalInbox = ({
  sp,
  email,
  requestPageUrl,
  context,
  getRequestUserIdSendEmail,
  clearRequestId,
}: IApprovelInbox) => {
  const [approvelRequests, setApprovelRequests] = useState<IApprovalRequest[]>(
    [],
  );
  const [approvalStatuses, setApprovelStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [requestStatuses, setRquestStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [refreshInbox, setRefreshInbox] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [openRequestDetails, setOpenRequestDetails] = useState<boolean>(false);
  const [choosenItem, setChoosenItem] = useState<IApprovalRequest | null>(null);
  const [requestData, setRequestData] = useState<IUserRequest>();
  const [requestsFromProcurement, setRequestsFromProcurement] =
    useState<IUserRequest[]>();

  const [editingRowId, setEditingRowId] = useState<number | null>(null);
  const [updateApproval, setUpdateApproval] = useState({
    historyId: 0,
    statusId: 0,
    statusTitle: "",
    comment: "",
    oldStatusId: 0,
  });

  const handleEdit = (item: IApprovalRequest) => {
    setEditingRowId(item.Id);

    setUpdateApproval({
      historyId: item.Id,
      statusId: item.StatusId,
      statusTitle: item.StatusTitle,
      comment: item.Comments ?? "",
      oldStatusId: item.StatusId,
    });
  };

  const handleCancel = () => {
    setEditingRowId(null);

    setUpdateApproval({
      historyId: 0,
      statusId: 0,
      statusTitle: "",
      comment: "",
      oldStatusId: 0,
    });
  };

  const handleApprovalAction = async (request: IUserRequest) => {
    try {
      setLoading(true);
      const requestApprovedStatusId = requestStatuses.find(
        (item) => item.Title === "Approved",
      );

      const requestRejectedStatusId = requestStatuses.find(
        (item) => item.Title === "Rejected",
      );

      const history = await getUserRequestApprovalDetails(sp, request.Id);

      const maxHistoryStepOrders =
        history.length > 0
          ? Math.max(...history.map((item) => item.StepOrder))
          : 0;

      const nextApproval = history.find(
        (item) => item.StepOrder === request.CurrentStep + 1,
      );
      const nextApproverId = nextApproval?.ApproverId;

      if (updateApproval.statusTitle === "Rejected") {
        await updateApprovelRequest(
          sp,
          {
            ...updateApproval,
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
      } else if (
        // if this last one should make approve
        request?.CurrentStep === maxHistoryStepOrders &&
        updateApproval.statusTitle !== "Rejected"
      ) {
        await updateApprovelRequest(
          sp,
          {
            ...updateApproval,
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
      } else if (
        // if not the last approvel and not make rejected
        request?.CurrentStep !== maxHistoryStepOrders &&
        updateApproval.statusTitle !== "Rejected"
      ) {
        const pendingApprovalHistoryStatusId = approvalStatuses.find(
          (s) => s.Title === "Pending",
        )?.Id;

        await updateApprovelRequest(
          sp,
          {
            ...updateApproval,
            requestId: request?.Id,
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
        await Promise.all([
          getApprovalRequests(),
          getApprovelStatus(),
          getRequestStatus(),
        ]);
        setEditingRowId(null);
        handleCancel();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getRequestStatus = async () => {
    const statuses = await getProcurementRequestsStatus(sp);
    setRquestStatuses(statuses ?? []);
  };

  const getApprovalRequests = async () => {
    try {
      const user = await getUserDataFromSharepoint(sp, email);

      if (!user) {
        console.error("User not found");
        return;
      }

      const requests = await UserApprovelRequests(sp, user.Id);
      setApprovelRequests(requests);

      if (requests.length > 0) {
        const procurementRequests = await Promise.all(
          requests.map((item) => getSingleRequest(sp, item.RequestId)),
        );

        setRequestsFromProcurement(procurementRequests);
      } else {
        setRequestsFromProcurement([]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getApprovelStatus = async () => {
    const statuses = await getApprovelHistoryStatus(sp);
    setApprovelStatuses(statuses ?? []);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          getApprovalRequests(),
          getApprovelStatus(),
          getRequestStatus(),
        ]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [refreshInbox]);

  const handleShowRequestDetails = async (item: IApprovalRequest) => {
    setChoosenItem(item);
    const requestData = await getSingleRequest(sp, item.RequestId);
    setRequestData(requestData);
    setOpenRequestDetails(true);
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
    }
  }, [getRequestUserIdSendEmail, approvelRequests]);

  const isReject = updateApproval?.statusTitle === "Rejected";
  const isDisabled =
    !updateApproval.historyId ||
    !updateApproval.statusId ||
    updateApproval.statusId === updateApproval.oldStatusId ||
    updateApproval?.statusTitle === "Waiting" ||
    (isReject && !updateApproval.comment.trim());

  const columns: IColumn[] = [
    {
      key: "Title",
      name: "Approver",
      fieldName: "Title",
      minWidth: 180,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <div>
          <div
            style={{
              fontWeight: 600,
              color: "#323130",
            }}
          >
            {item.Title}
          </div>
        </div>
      ),
    },
    {
      key: "RequestTitle",
      name: "Request Title",
      fieldName: "RequestTitle",
      minWidth: 220,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <div
          style={{
            fontWeight: 500,
            color: "#201f1e",
          }}
        >
          {item.RequestTitle}
        </div>
      ),
    },
    {
      key: "ActionDate",
      name: "Action Date",
      fieldName: "ActionDate",
      minWidth: 130,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <span
          style={{
            color: "#0f766e",
          }}
        >
          {item.ActionDate
            ? new Date(item.ActionDate).toLocaleDateString()
            : "-"}
        </span>
      ),
    },
    {
      key: "Role",
      name: "Role",
      fieldName: "Role",
      minWidth: 160,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <span
          style={{
            background: "#f3f2f1",
            padding: "4px 10px",
            borderRadius: "12px",
            fontSize: "13px",
          }}
        >
          {item.Role}
        </span>
      ),
    },

    {
      key: "StepOrder",
      name: "Step",
      fieldName: "StepOrder",
      minWidth: 90,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <span
          style={{
            fontWeight: 600,
            color: "#0f766e",
          }}
        >
          {item.StepOrder}
        </span>
      ),
    },
    {
      key: "StatusTitle",
      name: "Status",
      fieldName: "StatusTitle",
      minWidth: 120,

      headerClassName: styles.amountHeader,
      onRender: (item) => {
        const status = approvalStatuses.find(
          (s) => s.Title === item.StatusTitle,
        );

        const requestProcurement = requestsFromProcurement?.find(
          (request) => item.RequestId === request.Id,
        );
        console.log("item: ", item);

        const canEdit =
          item.ApprovelId === requestProcurement?.CurrentApproverId &&
          item.StepOrder === requestProcurement?.CurrentStep;

        const isEditing = editingRowId === item.Id;
        if (canEdit && isEditing) {
          return (
            <Dropdown
              selectedKey={updateApproval.statusId}
              onChange={(_, option) =>
                setUpdateApproval((prev) => ({
                  ...prev,
                  statusId: Number(option?.key),
                  statusTitle: String(option?.text ?? ""),
                }))
              }
              options={approvalStatuses
                .filter(
                  (item) =>
                    item.Title !== "Waiting" && item.Title !== "Pending",
                )
                .map((status) => ({
                  key: status.Id,
                  text: status.Title,
                }))}
            />
          );
        }

        return (
          <span
            style={{
              backgroundColor: status?.BackgroundColor ?? "#E5E7EB",
              color: status?.TextColor ?? "#374151",
              padding: "4px 10px",
              borderRadius: "12px",
              fontWeight: 600,
            }}
          >
            {item.StatusTitle}
          </span>
        );
      },
    },
    {
      key: "Comments",
      name: "Comments",
      fieldName: "Comments",
      minWidth: 220,
      headerClassName: styles.amountHeader,
      onRender: (item) => {
        const requestProcurement = requestsFromProcurement?.find(
          (request) => item.RequestId === request.Id,
        );
        const canEdit =
          item.ApprovelId === requestProcurement?.CurrentApproverId &&
          item.StepOrder === requestProcurement?.CurrentStep;
        const isEditing = editingRowId === item.Id;
        if (canEdit && isEditing) {
          return (
            <TextField
              multiline
              rows={2}
              value={updateApproval.comment}
              onChange={(_, value) =>
                setUpdateApproval((prev) => ({
                  ...prev,
                  comment: value ?? "",
                }))
              }
            />
          );
        }
        return (
          <TooltipHost content={item.Comments}>
            <div
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "250px",
                borderRadius: "8px",
              }}
            >
              {item.Comments}
            </div>
          </TooltipHost>
        );
      },
    },
    {
      key: "Actions",
      name: "Actions",
      minWidth: 170,
      onRender: (item) => {
        const requestProcurement = requestsFromProcurement?.find(
          (request) => request.Id === item.RequestId,
        );

        const canEdit =
          item.ApprovelId === requestProcurement?.CurrentApproverId &&
          item.StepOrder === requestProcurement?.CurrentStep;

        if (!canEdit) return null;

        const isEditing = editingRowId === item.Id;

        if (!isEditing) {
          return (
            <DefaultButton
              className={styles.button}
              text="Edit"
              onClick={() => handleEdit(item)}
            />
          );
        }

        return (
          <div style={{ display: "flex", gap: 8 }}>
            <DefaultButton
              style={{
                cursor: isDisabled ? "not-allowed" : "pointer",
              }}
              disabled={isDisabled}
              className={`${styles.button} ${!isDisabled ? styles.activeButton : styles.disabledButton}`}
              text="Save"
              onClick={() => handleApprovalAction(requestProcurement!)}
            />

            <DefaultButton
              className={styles.button}
              text="Cancel"
              onClick={handleCancel}
            />
          </div>
        );
      },
    },
  ];

  return (
    <>
      {loading ? (
        <div
          style={{
            marginTop: "20px",
          }}
        >
          <Spinner size={SpinnerSize.large} styles={spinnerStyles} />
        </div>
      ) : (
        <div>
          {" "}
          {!openRequestDetails && approvelRequests.length > 0 ? (
            <DetailsList
              items={approvelRequests}
              columns={columns}
              selectionMode={SelectionMode.none}
              onItemInvoked={(item) => {
                handleShowRequestDetails(item);
              }}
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
          ) : (
            !openRequestDetails && (
              <p className={styles.emptyMessage}>
                No Approval requests found for you
              </p>
            )
          )}
          {choosenItem && openRequestDetails && (
            <>
              <RequestDetails
                openRequestDetails={openRequestDetails}
                requestFromArrovel={choosenItem}
                setRefreshInbox={setRefreshInbox}
                setOpenRequestDetails={setOpenRequestDetails}
                requestFromProcurementData={requestData}
                sp={sp}
                requestPageUrl={requestPageUrl}
                context={context}
              />
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ApprovalInbox;
