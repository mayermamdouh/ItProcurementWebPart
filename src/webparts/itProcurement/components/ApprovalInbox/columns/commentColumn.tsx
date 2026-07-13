import * as React from "react";
import { IColumn, IconButton, TextField } from "@fluentui/react";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import {
  IComment,
  IUpdateApproval,
  IUserRequest,
} from "../../../types/UserTypes";
import globalStyles from "../../ItProcurement.module.scss";
import styles from '../ApprovalInbox.module.scss';

interface ICommentColumnProps {
  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;
  updateApproval: IUpdateApproval;
  setUpdateApproval: React.Dispatch<React.SetStateAction<IUpdateApproval>>;
  setSelectedComments: React.Dispatch<React.SetStateAction<IComment[]>>;
  setIsCommentsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const getCommentColumn = ({
  requestsFromProcurement,
  editingRowId,
  updateApproval,
  setUpdateApproval,
  setSelectedComments,
  setIsCommentsDialogOpen,
}: ICommentColumnProps): IColumn => ({
  key: "Comments",
  name: "Comments",
  fieldName: "Comments",
  minWidth: 300,
  headerClassName: globalStyles.amountHeader,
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
});
