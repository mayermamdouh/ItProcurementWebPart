import * as React from "react";
import { DefaultButton, Dialog, DialogFooter } from "@fluentui/react";
import { IComment } from "../../../../types/UserTypes";
import styles from "../CommentDialog/CommentsDialog.module.scss";
import styleButton from "../../styles/Buttons.module.scss";

interface ICommentsDialogProps {
  isOpen: boolean;
  comments: IComment[];
  onDismiss: () => void;
}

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
      modalProps={{
        isBlocking: false,
        scrollableContentClassName: styles.scrollableContent,
      }}
      minWidth={500}
      maxWidth={900}
    >
      <div className={styles.dialogContent}>
        {comments.length === 0 ? (
          <p className={styles.emptyMessage}>No comments available.</p>
        ) : (
          comments.map((comment) => (
            <div className={styles.commentCard}>
              <div className={styles.commentHeader}>
                <div className={styles.commentInfo}>
                  <span className={styles.action}>{comment.action}</span>

                  {comment.action === "Returned" && (
                    <span className={styles.returnedTo}>
                      Returned To: {comment.toApproverName}
                    </span>
                  )}
                </div>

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
