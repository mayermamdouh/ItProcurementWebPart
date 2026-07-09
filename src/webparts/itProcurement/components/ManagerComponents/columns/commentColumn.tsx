import * as React from "react";
import { IColumn, TextField } from "@fluentui/react";
import { TooltipHost } from "office-ui-fabric-react/lib/components/Tooltip/TooltipHost";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { IUserRequest } from "../../../types/UserTypes";

interface ICommentColumnProps {
  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;
  updateApproval: any;
  setUpdateApproval: React.Dispatch<React.SetStateAction<any>>;
}

export const getCommentColumn = ({
  requestsFromProcurement,
  editingRowId,
  updateApproval,
  setUpdateApproval,
}: ICommentColumnProps): IColumn => ({
  key: "Comments",
  name: "Comments",
  fieldName: "Comments",
  minWidth: 220,

  onRender: (item: IApprovalRequest) => {
    const requestProcurement = requestsFromProcurement.find(
      (request) => request.Id === item.RequestId,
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
            setUpdateApproval((prev: any) => ({
              ...prev,
              comment: value ?? "",
            }))
          }
        />
      );
    }

    return (
      <TooltipHost content={item.Comments ?? ""}>
        <div
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: "250px",
            borderRadius: "8px",
          }}
        >
          {item.Comments ?? ""}
        </div>
      </TooltipHost>
    );
  },
});
