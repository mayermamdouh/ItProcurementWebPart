import React from "react";
import { Dropdown, IColumn, TextField } from "@fluentui/react";
import { TooltipHost } from "@fluentui/react";
import {
  IApprovalHistory,
  IComment,
  IStatusMap,
  IUpdateApproval,
} from "../../../types/UserTypes";
import globalStyles from "../../ItProcurement.module.scss";
import styles from "../RequestDetails.module.scss";

interface Props {
  approvalHistory: any;
  approvalStatuses: IStatusMap;
  requestFromProcurementData: any;
  requestFromArrovel: any;
  updateApproval: IUpdateApproval;
  setUpdateApproval: any;
}

export const getApprovalHistoryColumns = ({
  approvalHistory,
  approvalStatuses,
  requestFromProcurementData,
  requestFromArrovel,
  updateApproval,
  setUpdateApproval,
}: Props): IColumn[] => [
  {
    key: "StepOrder",
    name: "Step",
    fieldName: "StepOrder",
    minWidth: 60,
    headerClassName: globalStyles.amountHeader,
  },

  {
    key: "Role",
    name: "Role",
    fieldName: "Role",
    minWidth: 180,
    headerClassName: globalStyles.amountHeader,
  },

  {
    key: "Approver",
    name: "Approver",
    fieldName: "Approver",
    minWidth: 180,
    headerClassName: globalStyles.amountHeader,
  },

  {
    key: "Status",
    name: "Status",
    fieldName: "Status",
    minWidth: 120,
    headerClassName: globalStyles.amountHeader,

    onRender: (item: IApprovalHistory) => {
      const status = approvalStatuses[item.Status];
      const ifFirstApprovel = requestFromProcurementData?.CurrentStep <= 1;
      const canEdit =
        requestFromProcurementData?.CurrentApproverId ===
          requestFromArrovel?.ApprovelId &&
        item.StepOrder === requestFromProcurementData?.CurrentStep;

      if (canEdit) {
        return (
          <Dropdown
            selectedKey={
              updateApproval.historyId === item.Id
                ? updateApproval.statusId
                : item.StatusId
            }
            onChange={(_, option) =>
              setUpdateApproval((prev: IUpdateApproval) => ({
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
                (s) =>
                  s.StatusCode !== approvalStatuses.WAITING.StatusCode &&
                  s.StatusCode !== approvalStatuses.PENDING.StatusCode &&
                  (!ifFirstApprovel ||
                    s.StatusCode !== approvalStatuses.RETURNED.StatusCode),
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
    key: "ReturnedTo",
    name: "Returned To",
    fieldName: "ReturnedTo",
    minWidth: 180,
    headerClassName: globalStyles.amountHeader,
    onRender: (item: IApprovalHistory) => {
      const canEdit =
        requestFromProcurementData?.CurrentApproverId ===
          requestFromArrovel?.ApprovelId &&
        item.StepOrder === requestFromProcurementData?.CurrentStep;
      if (
        canEdit &&
        updateApproval.statusTitle === approvalStatuses.RETURNED.Title
      ) {
        const previousApprovers = approvalHistory.filter(
          (approval: IApprovalHistory) => approval.StepOrder < item.StepOrder,
        );
        return (
          <Dropdown
            placeholder="Select user"
            selectedKey={updateApproval.returnToId}
            styles={{
              title: {
                fontSize: 11,
              },
              dropdownItem: {
                fontSize: 11,
              },
              dropdownItemSelected: {
                fontSize: 11,
              },
            }}
            options={previousApprovers.map((approval: IApprovalHistory) => ({
              key: approval.Id,
              text: `${approval.Role} - ${approval.Approver}`,
            }))}
            onChange={(_, option) => {
              const selectedApproval = previousApprovers.find(
                (a: IApprovalHistory) => a.Id === option?.key,
              );

              if (!selectedApproval) return;

              setUpdateApproval((prev: IUpdateApproval) => ({
                ...prev,
                returnToId: selectedApproval.ApproverId,
                returnToName: option?.text,
                returnToStep: selectedApproval.StepOrder,
                returnToHistoryId: selectedApproval.Id,
              }));
            }}
          />
        );
      }
      return <span>{"-"}</span>;
    },
  },

  {
    key: "Comments",
    name: "Comments",
    fieldName: "Comments",
    minWidth: 240,
    headerClassName: globalStyles.amountHeader,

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
            value={updateApproval.comment}
            onChange={(_, value) =>
              setUpdateApproval((prev: IUpdateApproval) => ({
                ...prev,
                comment: value ?? "",
              }))
            }
          />
        );
      }

      return (
        <>
          {Array.isArray(item.Comments) &&
            item.Comments.map((comment: IComment, index) => (
              <TooltipHost
                key={index}
                content={
                  <>
                    {comment.toApproverName && (
                      <div>{comment.toApproverName}</div>
                    )}
                    <div>{comment.commentText}</div>
                  </>
                }
              >
                <div className={styles.displayComments}>
                  <div className={styles.commentHeader}>
                    <span className={styles.returnedTo}>
                      {comment.toApproverName || "-"}
                    </span>

                    <span className={styles.commentDate}>
                      {comment.actionDate
                        ? new Date(comment.actionDate).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <div className={styles.commentText}>
                    {comment.commentText}
                  </div>
                </div>
              </TooltipHost>
            ))}
        </>
      );
    },
  },
];
