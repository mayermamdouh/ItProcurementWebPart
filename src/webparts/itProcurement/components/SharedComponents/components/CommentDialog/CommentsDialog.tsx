import * as React from "react";
import {
  DefaultButton,
  Dialog,
  DialogFooter,
  DialogType,
} from "@fluentui/react";
import { IComment } from "../../../../types/UserTypes";
import styles from "../CommentDialog/CommentsDialog.module.scss";
import styleButton from "../../styles/Buttons.module.scss";

interface ICommentsDialogProps {
  isOpen: boolean;
  comments: IComment[];
  onDismiss: () => void;
}

const dialogStyles = {
  main: {
    selectors: {
      ["@media (min-width: 480px)"]: {
        minWidth: "40vw",
        maxWidth: "60vw",
        minHight: "40vh",
        maxHight: "60vh",
        borderRadius: 12,
      },
    },
  },
};

const CommentsDialog = ({
  isOpen,
  comments,
  onDismiss,
}: ICommentsDialogProps) => {
  return (
    <Dialog
      hidden={!isOpen}
      onDismiss={onDismiss}
      dialogContentProps={{
        title: "Comments",
      }}
      styles={dialogStyles}
    >
      <div className={styles.dialogContent}>
        {comments.length === 0 ? (
          <p className={styles.emptyMessage}>No comments available.</p>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className={styles.commentCard}>
              <div className={styles.commentHeader}>
                <span className={styles.returnedTo}>
                  Returned To: {comment.toApproverName ?? "-"}
                </span>

                <span className={styles.date}>
                  {comment.actionDate
                    ? new Date(comment.actionDate).toLocaleString()
                    : "-"}
                </span>
              </div>

              <div className={styles.commentText}>{comment.commentText}</div>
            </div>
          ))
        )}
      </div>

      <DialogFooter>
        <DefaultButton
          className={styleButton.button}
          text="Close"
          onClick={onDismiss}
        />
      </DialogFooter>
    </Dialog>
  );
};

export default CommentsDialog;
