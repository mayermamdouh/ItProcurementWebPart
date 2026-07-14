import * as React from "react";
import { Dropdown, IColumn } from "@fluentui/react";
import {
  IStatusCodeMap,
  IStatusIdMap,
  IUserRequest,
} from "../../../types/UserTypes";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import globalStyles from "../../ItProcurement.module.scss";

interface IStatusColumnProps {
  approvalStatuses: IStatusIdMap;
  approvalStatusesByCode: IStatusCodeMap;

  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;
  updateApproval: any;
  setUpdateApproval: React.Dispatch<React.SetStateAction<any>>;
}

export const getStatusColumn = ({
  approvalStatuses,
  approvalStatusesByCode,
  requestsFromProcurement,
  editingRowId,
  updateApproval,
  setUpdateApproval,
}: IStatusColumnProps): IColumn => ({
  key: "StatusTitle",
  name: "Status",
  fieldName: "StatusTitle",
  minWidth: 120,
  headerClassName: globalStyles.amountHeader,

  onRender: (item: IApprovalRequest) => {
    const status = approvalStatuses[item.Status];

    const requestProcurement = requestsFromProcurement.find(
      (request) => request.Id === item.RequestId,
    );

    const ifFirstApprovel = (requestProcurement?.CurrentStep ?? 0) <= 1;

    const canEdit =
      item.ApprovelId === requestProcurement?.CurrentApproverId &&
      item.StepOrder === requestProcurement?.CurrentStep;

    const isEditing = editingRowId === item.Id;

    if (canEdit && isEditing) {
      return (
        <Dropdown
          selectedKey={updateApproval.statusId}
          onChange={(_, option) =>
            setUpdateApproval((prev: any) => ({
              ...prev,
              statusId: Number(option?.key),
            }))
          }
          options={Object.keys(approvalStatuses)
            .map((key) => approvalStatuses[Number(key)])
            .filter(
              (status) =>
                status.Id !== approvalStatusesByCode.WAITING.Id &&
                status.Id !== approvalStatusesByCode.PENDING.Id &&
                (!ifFirstApprovel ||
                  status.Id !== approvalStatusesByCode.RETURNED.Id),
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
        {status?.Title ?? "-"}
      </span>
    );
  },
});
