import React from "react";
import { Dropdown, IColumn, TextField } from "@fluentui/react";
import { TooltipHost } from "@fluentui/react";
import { IApprovalHistory, IStatusMap } from "../../../types/UserTypes";
import styles from "../../ItProcurement.module.scss";

interface Props {
  approvalStatuses: IStatusMap;
  requestFromProcurementData: any;
  requestFromArrovel: any;
  updateApprovel: any;
  setUpdateApprovel: any;
}

export const getApprovalHistoryColumns = ({
  approvalStatuses,
  requestFromProcurementData,
  requestFromArrovel,
  updateApprovel,
  setUpdateApprovel,
}: Props): IColumn[] => [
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

    onRender: (item: IApprovalHistory) => {
      const status = approvalStatuses[item.Status];

      const canEdit =
        requestFromProcurementData?.CurrentApproverId ===
          requestFromArrovel?.ApprovelId &&
        item.StepOrder === requestFromProcurementData?.CurrentStep;

      if (canEdit) {
        return (
          <Dropdown
            selectedKey={
              updateApprovel.historyId === item.Id
                ? updateApprovel.statusId
                : item.StatusId
            }
            onChange={(_, option) =>
              setUpdateApprovel((prev: any) => ({
                ...prev,
                statusId: Number(option?.key),
                statusTitle: String(option?.text ?? ""),
                historyId: item.Id,
                oldStatusId: item.StatusId,
              }))
            }
            options={Object.keys(approvalStatuses)
              .map((key) => approvalStatuses[key])
              .filter(
                (s) => s.StatusCode !== "WAITING" && s.StatusCode !== "PENDING",
              )
              .map((s) => ({
                key: s.Id,
                text: s.Title,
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

    onRender: (item: IApprovalHistory) => {
      const canEdit =
        requestFromProcurementData?.CurrentApproverId ===
          requestFromArrovel?.ApprovelId &&
        item.StepOrder === requestFromProcurementData?.CurrentStep;

      if (canEdit) {
        return (
          <TextField
            multiline
            rows={2}
            value={updateApprovel.comment}
            onChange={(_, value) =>
              setUpdateApprovel((prev: any) => ({
                ...prev,
                comment: value ?? "",
              }))
            }
          />
        );
      }

      return (
        <TooltipHost content={item.Comment ?? ""}>
          <div>{item.Comment}</div>
        </TooltipHost>
      );
    },
  },
];
