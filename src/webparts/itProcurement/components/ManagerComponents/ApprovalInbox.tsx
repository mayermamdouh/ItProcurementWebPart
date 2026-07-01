import React, { useEffect, useState } from "react";
import {
  getUserDataFromSharepoint,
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
  IProcurementRequestsStatus,
  IUserRequest,
} from "../../types/UserTypes";
import RequestDetails from "../SharedComponents/RequestDetails";
import styles from "../ItProcurement.module.scss";
import {
  getApprovelHistoryStatus,
  getSingleRequest,
} from "../../services/UserRequests";
import { TooltipHost } from "office-ui-fabric-react/lib/components/Tooltip/TooltipHost";
import { spinnerStyles } from "../UserComponents/MyRequests";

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
  const [refreshInbox, setRefreshInbox] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [openRequestDetails, setOpenRequestDetails] = useState<boolean>(false);
  const [choosenItem, setChoosenItem] = useState<IApprovalRequest | null>(null);
  const [requestData, setRequestData] = useState<IUserRequest>();

  const getApprovalRequests = async () => {
    const user = await getUserDataFromSharepoint(sp, email);

    if (!user) {
      console.error("User not found");
      return;
    }
    const requests = await UserApprovelRequests(sp, user.Id);
    setApprovelRequests(requests ?? []);
    setLoading(false);
  };

  const getApprovelStatus = async () => {
    const statuses = await getApprovelHistoryStatus(sp);
    setApprovelStatuses(statuses ?? []);
  };

  useEffect(() => {
    Promise.all([getApprovalRequests(), getApprovelStatus()]);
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

  const getStatusProperties = (request: any) => {
    const status = approvalStatuses.find(
      (s) => s.Title === request.StatusTitle,
    );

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
        {request.StatusTitle}
      </span>
    );
  };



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
      key: "StatusTitle",
      name: "Status",
      fieldName: "StatusTitle",
      minWidth: 120,
      onRender: (item) => getStatusProperties(item),
      headerClassName: styles.amountHeader,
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
      key: "Comments",
      name: "Comments",
      fieldName: "Comments",
      minWidth: 220,
      headerClassName: styles.amountHeader,
      onRender: (item) => (
        <TooltipHost content={item.Comments}>
          <div
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "250px",
              color: "#0f766e",
            }}
          >
            {item.Comments || "-"}
          </div>
        </TooltipHost>
      ),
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
