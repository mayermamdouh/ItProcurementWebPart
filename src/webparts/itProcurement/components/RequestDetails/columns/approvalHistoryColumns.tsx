import React from "react";
import { Dropdown, IColumn, IconButton, TextField } from "@fluentui/react";
import {
  IApprovalHistory,
  IComment,
  IStatusCodeMap,
  IStatusIdMap,
  IUpdateApproval,
} from "../../../types/UserTypes";
import globalStyles from "../../ItProcurement.module.scss";
import styles from "../RequestDetails.module.scss";

interface Props {
  approvalHistory: any;
  approvalStatuses: IStatusIdMap;
  approvalStatusesByCode: IStatusCodeMap;
  requestFromProcurementData: any;
  requestFromArrovel: any;
  updateApproval: IUpdateApproval;
  setUpdateApproval: React.Dispatch<React.SetStateAction<IUpdateApproval>>;
  setSelectedComments: React.Dispatch<React.SetStateAction<IComment[]>>;
  setIsCommentsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const getApprovalHistoryColumns = ({
  approvalHistory,
  approvalStatuses,
  approvalStatusesByCode,
  requestFromProcurementData,
  requestFromArrovel,
  updateApproval,
  setUpdateApproval,
  setSelectedComments,
  setIsCommentsDialogOpen,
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
                : item.Status
            }
            onChange={(_, option) =>
              setUpdateApproval((prev: IUpdateApproval) => ({
                ...prev,
                statusId: Number(option?.key),
                historyId: item.Id,
                oldStatusId: item.Status,
              }))
            }
            options={Object.keys(approvalStatuses)
              .map((key) => approvalStatuses[Number(key)])
              .filter(
                (s) =>
                  s.Id !== approvalStatusesByCode.WAITING.Id &&
                  s.Id !== approvalStatusesByCode.PENDING.Id &&
                  (!ifFirstApprovel ||
                    s.Id !== approvalStatusesByCode.RETURNED.Id),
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
          {status.Title}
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
        updateApproval.statusId === approvalStatusesByCode.RETURNED.Id
      ) {
        const previousApprovers = approvalHistory.filter(
          (approval: IApprovalHistory) => approval.StepOrder < item.StepOrder,
        );
        return (
          <Dropdown
            placeholder="Select user"
            selectedKey={updateApproval.returnToHistoryId}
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
                returnToName: option?.text ?? "",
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
    minWidth: 300,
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

      const comments = Array.isArray(item.Comments) ? item.Comments : [];

      if (comments.length === 0) {
        return "-";
      }

      return (
        <IconButton
          iconProps={{ iconName: "CommentSolid" }}
          className={styles.commentIcon}
          title="View Comments"
          ariaLabel="View Comments"
          onClick={() => {
            setSelectedComments(comments);
            setIsCommentsDialogOpen(true);
          }}
        />
      );
    },
  },
];
