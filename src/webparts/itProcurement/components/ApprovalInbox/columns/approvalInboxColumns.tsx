import * as React from "react";
import { IColumn } from "@fluentui/react";
import styles from "../../ItProcurement.module.scss";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import {
  IApprovalHistory,
  IComment,
  IStatusMap,
  IUpdateApproval,
  IUserRequest,
} from "../../../types/UserTypes";

import { getStatusColumn } from "./statusColumn";
import { getCommentColumn } from "./commentColumn";
import { getActionsColumn } from "./actionsColumn";
import { getReturnToColumn } from "./returnedColumn";

interface IApprovalInboxColumnsProps {
  approvalStatuses: IStatusMap;
  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;
  updateApproval: IUpdateApproval;
  setUpdateApproval: React.Dispatch<React.SetStateAction<IUpdateApproval>>;
  handleEdit: (item: IApprovalRequest) => void;
  handleCancel: () => void;
  handleApprovalAction: (request: IUserRequest) => void;
  isDisabled: boolean;
  approvalHistoryMap: Record<number, IApprovalHistory[]>;
  setSelectedComments: React.Dispatch<React.SetStateAction<IComment[]>>;
  setIsCommentsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const getApprovalInboxColumns = ({
  approvalStatuses,
  requestsFromProcurement,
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
}: IApprovalInboxColumnsProps): IColumn[] => [
  {
    key: "Title",
    name: "Approver",
    fieldName: "Title",
    minWidth: 180,
    headerClassName: styles.amountHeader,
    onRender: (item: IApprovalRequest) => (
      <div style={{ fontWeight: 600, color: "#323130" }}>{item.Title}</div>
    ),
  },
  {
    key: "RequestTitle",
    name: "Request Title",
    fieldName: "RequestTitle",
    minWidth: 220,
    headerClassName: styles.amountHeader,
    onRender: (item: IApprovalRequest) => (
      <div style={{ fontWeight: 500, color: "#201f1e" }}>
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
    onRender: (item: IApprovalRequest) => (
      <span style={{ color: "#0f766e" }}>
        {item.ActionDate ? new Date(item.ActionDate).toLocaleDateString() : "-"}
      </span>
    ),
  },
  {
    key: "Role",
    name: "Role",
    fieldName: "Role",
    minWidth: 160,
    headerClassName: styles.amountHeader,
    onRender: (item: IApprovalRequest) => (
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
    onRender: (item: IApprovalRequest) => (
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

  getStatusColumn({
    approvalStatuses,
    requestsFromProcurement,
    editingRowId,
    updateApproval,
    setUpdateApproval,
  }),

  getReturnToColumn({
    approvalStatuses,
    requestsFromProcurement,
    editingRowId,
    updateApproval,
    setUpdateApproval,
    approvalHistoryMap,
  }),

  getCommentColumn({
    requestsFromProcurement,
    editingRowId,
    updateApproval,
    setUpdateApproval,
    setSelectedComments,
    setIsCommentsDialogOpen,
  }),

  getActionsColumn({
    requestsFromProcurement,
    editingRowId,
    isDisabled,
    handleEdit,
    handleCancel,
    handleApprovalAction,
  }),
];
