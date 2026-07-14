import * as React from "react";
import { Dropdown, IColumn } from "@fluentui/react";
import {
  IApprovalHistory,
  IStatusCodeMap,
  IStatusIdMap,
  IUpdateApproval,
  IUserRequest,
} from "../../../types/UserTypes";
import globalStyles from "../../ItProcurement.module.scss";

interface IStatusColumnProps {
  approvalStatuses: IStatusIdMap;
  approvalStatusesByCode: IStatusCodeMap;
  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;
  updateApproval: any;
  setUpdateApproval: React.Dispatch<React.SetStateAction<any>>;
  approvalHistoryMap: Record<number, IApprovalHistory[]>;
}

export const getReturnToColumn = ({
  approvalStatuses,
  approvalStatusesByCode,
  requestsFromProcurement,
  editingRowId,
  updateApproval,
  setUpdateApproval,
  approvalHistoryMap,
}: IStatusColumnProps): IColumn => ({
  key: "ReturnTo",
  name: "ReturnTo",
  fieldName: "ReturnTo",
  minWidth: 180,
  headerClassName: globalStyles.amountHeader,
  onRender: (item) => {
    const requestProcurement = requestsFromProcurement.find(
      (request) => request.Id === item.RequestId,
    );

    const canEdit =
      item.ApprovelId === requestProcurement?.CurrentApproverId &&
      item.StepOrder === requestProcurement?.CurrentStep;

    const isEditing = editingRowId === item.Id;

    const requestHistory = approvalHistoryMap[item.RequestId] ?? [];

    const previousApprovers = requestHistory.filter(
      (approval) => approval.StepOrder < item.StepOrder,
    );

    if (
      canEdit &&
      isEditing &&
      updateApproval.statusId === approvalStatusesByCode.RETURNED.Id
    ) {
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
          options={previousApprovers.map((approval) => ({
            key: approval.Id,
            text: `${approval.Role} - ${approval.Approver}`,
          }))}
          onChange={(_, option) => {
            const selectedApproval = previousApprovers.find(
              (approval) => approval.Id === option?.key,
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

    return <span>-</span>;
  },
});
