import * as React from "react";
import { IColumn } from "@fluentui/react";
import {
  IBusinessUnitMap,
  IStatusIdMap,
  IUserRequest,
} from "../../../../types/UserTypes";
import styles from "../../../ItProcurement.module.scss";

export const getMyRequestsColumns = (
  statuses: IStatusIdMap,
  businessUnitsMap: IBusinessUnitMap,
): IColumn[] => {
  return [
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
        const status = statuses[item.Status];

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
            {status?.Title ?? "-"}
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
      onRender: (item: IUserRequest) => (
        <span style={{ color: "#475569" }}>{item.RequestDate}</span>
      ),
    },
    {
      key: "SubmittedDate",
      name: "Submitted Date",
      fieldName: "SubmittedDate",
      minWidth: 140,
      headerClassName: styles.amountHeader,
      onRender: (item: IUserRequest) => (
        <span style={{ color: "#475569" }}>{item.SubmittedDate}</span>
      ),
    },
    {
      key: "TotalAmount",
      name: "Total Amount",
      fieldName: "TotalAmount",
      minWidth: 100,
      headerClassName: styles.amountHeader,
      onRender: (item: IUserRequest) => (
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
      minWidth: 120,
      headerClassName: styles.amountHeader,
      onRender(item) {
        return businessUnitsMap[item.BusinessUnit]?.Title || "-";
      },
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
  ];
};
