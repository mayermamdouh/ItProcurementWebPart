import {
  DefaultButton,
  DetailsList,
  IColumn,
  SelectionMode,
  TextField,
} from "@fluentui/react";
import React, { useEffect, useMemo, useState } from "react";
import {
  IMyRequests,
  IProcurementRequestsStatus,
  IUserRequest,
} from "../../types/UserTypes";
import {
  getProcurementRequestsStatus,
  getUsersRequests,
} from "../../services/UserRequests";
import { Spinner, SpinnerSize } from "@fluentui/react/lib/Spinner";
import RequestDetails from "../SharedComponents/RequestDetails";
import styles from "../ItProcurement.module.scss";
import { ISpinnerStyles } from "office-ui-fabric-react/lib/components/Spinner/Spinner.types";
import { IDropdownOption } from "office-ui-fabric-react/lib/components/Dropdown/Dropdown.types";
import { Dropdown } from "office-ui-fabric-react/lib/components/Dropdown/Dropdown";
import { DatePicker } from "office-ui-fabric-react/lib/components/DatePicker/DatePicker";

export const spinnerStyles: Partial<ISpinnerStyles> = {
  circle: {
    borderTopColor: "#0f766e",
  },
};

const MyRequests = ({
  sp,
  userEmail,
  setActiveView,
  refreshRequests,
  setEditView,
  setChoosenItem,
  choosenItem,
  setRefreshRequests,
  getRequestIdSendEmail,
  clearRequestId,
}: IMyRequests) => {
  const [requests, setRequests] = useState<IUserRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [openRequestDetails, setOpenRequestDetails] = useState<boolean>(false);
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  const [searchTitle, setSearchTitle] = useState("");
  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [toDate, setToDate] = useState<Date | undefined>();
  const [statuses, setStatuses] = useState<IProcurementRequestsStatus[]>([]);

  const getUserRequests = async () => {
    const requests = await getUsersRequests(sp, userEmail);
    const statuses = await getProcurementRequestsStatus(sp);
    setStatuses(statuses ?? []);
    setRequests(requests ?? []);
    setLoading(false);
  };
  useEffect(() => {
    getUserRequests();
  }, [refreshRequests]);

  const handleShowRequestDetails = (item: IUserRequest) => {
    setChoosenItem(item);
    if (item.Status === "Draft") {
      setActiveView("CreateRequest");
      setEditView(true);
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
  }, [getRequestIdSendEmail, requests]);

  const statusOptions: IDropdownOption[] = [
    { key: "All", text: "All" },
    { key: "Pending", text: "Pending" },
    { key: "Approved", text: "Approved" },
    { key: "Draft", text: "Draft" },
    { key: "Rejected", text: "Rejected" },
  ];

  const filteredRequests = requests.filter((request) => {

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

  const columns: IColumn[] = useMemo(
    () => [
      {
        key: "Title",
        name: "Title",
        fieldName: "Title",
        minWidth: 120,
        headerClassName: styles.amountHeader,
      },
      {
        key: "Status",
        name: "Status",
        fieldName: "Status",
        minWidth: 140,
        headerClassName: styles.amountHeader,
        onRender: (item: IUserRequest) => {
          const status = statuses.find((s) => s.Title === item.Status);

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
              {item.Status}
            </span>
          );
        },
      },
      {
        key: "RequestDate",
        name: "Request Date",
        fieldName: "RequestDate",
        minWidth: 140,
        headerClassName: styles.amountHeader,
        onRender: (item) => (
          <span style={{ color: "#475569" }}>{item.RequestDate}</span>
        ),
      },
      {
        key: "SubmittedDate",
        name: "Submitted Date",
        fieldName: "SubmittedDate",
        minWidth: 140,
        headerClassName: styles.amountHeader,
        onRender: (item) => (
          <span style={{ color: "#475569" }}>{item.SubmittedDate}</span>
        ),
      },
      {
        key: "TotalAmount",
        name: "Total Amount",
        fieldName: "TotalAmount",
        minWidth: 100,
        headerClassName: styles.amountHeader,
        onRender: (item) => (
          <span
            style={{
              fontWeight: 600,
              color: "#0f766e",
            }}
          >
            {item.TotalAmount} EGP
          </span>
        ),
      },
      {
        key: "BusinessUnit",
        name: "Business Unit",
        fieldName: "BusinessUnit",
        minWidth: 100,
        headerClassName: styles.amountHeader,
      },
      {
        key: "BusinessUnitId",
        name: "Business Unit Id",
        fieldName: "BusinessUnitId",
        minWidth: 100,
        isCollapsible: true,
        headerClassName: styles.amountHeader,
      },
      {
        key: "CurrentApprover",
        name: "Current Approver",
        fieldName: "CurrentApprover",
        minWidth: 120,
        headerClassName: styles.amountHeader,
      },
      {
        key: "CurrentStep",
        name: "Current Step",
        fieldName: "CurrentStep",
        minWidth: 120,
        headerClassName: styles.amountHeader,
      },
      {
        key: "Comment",
        name: "Comment",
        fieldName: "Comment",
        minWidth: 120,
        isCollapsible: true,
        headerClassName: styles.amountHeader,
      },
    ],
    [statuses],
  );

  const handleResetFilters = () => {
    setSelectedStatus("All");
    setSearchTitle("");
    setFromDate(undefined);
    setToDate(undefined);
  };

  return (
    <div>
      {loading ? (
        <div
          style={{
            marginTop: "20px",
          }}
        >
          <Spinner size={SpinnerSize.large} styles={spinnerStyles} />
        </div>
      ) : requests.length > 0 ? (
        <>
          {!openRequestDetails && (
            <>
              <div className={styles.filterContainer}>
                <div className={styles.filterRow}>
                  <TextField
                    styles={{ root: { flex: 1 } }}
                    label="Search Title"
                    placeholder="Search by request title..."
                    value={searchTitle}
                    onChange={(_, value) => setSearchTitle(value || "")}
                  />
                </div>

                <div className={styles.filterRow}>
                  <Dropdown
                    label="Status"
                    styles={{ root: { flex: 1 } }}
                    options={statusOptions}
                    selectedKey={selectedStatus}
                    onChange={(_, option) =>
                      setSelectedStatus(option?.key as string)
                    }
                  />
                  <DatePicker
                    label="From Date"
                    styles={{ root: { flex: 1 } }}
                    value={fromDate}
                    onSelectDate={(date) => setFromDate(date ?? undefined)}
                  />

                  <DatePicker
                    label="To Date"
                    styles={{ root: { flex: 1 } }}
                    value={toDate}
                    onSelectDate={(date) => setToDate(date ?? undefined)}
                  />

                  <DefaultButton
                    text="Reset Filters"
                    className={styles.button}
                    style={{ flex: 1, marginTop: 28 }}
                    onClick={handleResetFilters}
                  />
                </div>
              </div>
              {requests.length > 0 && filteredRequests.length === 0 ? (
                <div className={styles.emptyMessage}>
                  No requests found for the selected criteria
                </div>
              ) : (
                <DetailsList
                  items={filteredRequests}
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
              )}
            </>
          )}
          {choosenItem !== null && openRequestDetails && (
            <>
              <RequestDetails
                openRequestDetails={openRequestDetails}
                setOpenRequestDetails={setOpenRequestDetails}
                requestDetails={choosenItem}
                sp={sp}
              />
              <DefaultButton
                className={styles.button}
                style={{
                  width: "40%",
                  margin: "15px auto 0",
                  display: "block",
                }}
                name="Back"
                text="Back"
                allowDisabledFocus
                onClick={() => setOpenRequestDetails(false)}
              />
            </>
          )}
        </>
      ) : (
        <p className={styles.emptyMessage}>No requests found for you</p>
      )}
    </div>
  );
};

export default MyRequests;
