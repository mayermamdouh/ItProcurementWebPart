import * as React from "react";
import { IColumn, TextField } from "@fluentui/react";
import { TooltipHost } from "office-ui-fabric-react/lib/components/Tooltip/TooltipHost";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import {
  IComment,
  IUpdateApproval,
  IUserRequest,
} from "../../../types/UserTypes";
import styles from "../ApprovalInbox.module.scss";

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

                <div className={styles.commentText}>{comment.commentText}</div>
              </div>
            </TooltipHost>
          ))}
      </>
    );
  },
});
