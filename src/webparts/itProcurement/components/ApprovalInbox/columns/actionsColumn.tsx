import * as React from "react";
import { DefaultButton, IColumn } from "@fluentui/react";
import styles from "../../SharedComponents/styles/Buttons.module.scss";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { IUserRequest } from "../../../types/UserTypes";
import globalStyles from "../../ItProcurement.module.scss";

interface IActionsColumnProps {
  requestsFromProcurement: IUserRequest[];
  editingRowId: number | null;

  isDisabled: boolean;

  handleEdit: (item: IApprovalRequest) => void;
  handleCancel: () => void;
  handleApprovalAction: (request: IUserRequest) => void;
}

export const getActionsColumn = ({
  requestsFromProcurement,
  editingRowId,
  isDisabled,
  handleEdit,
  handleCancel,
  handleApprovalAction,
}: IActionsColumnProps): IColumn => ({
  key: "Actions",
  name: "Actions",
  minWidth: 170,
  headerClassName: globalStyles.amountHeader,
  onRender: (item: IApprovalRequest) => {
    const requestProcurement = requestsFromProcurement.find(
      (request) => request.Id === item.RequestId,
    );

    const canEdit =
      item.ApprovelId === requestProcurement?.CurrentApproverId &&
      item.StepOrder === requestProcurement?.CurrentStep;

    if (!canEdit) {
      return null;
    }

    const isEditing = editingRowId === item.Id;

    if (!isEditing) {
      return (
        <DefaultButton
          className={styles.button}
          text="Edit"
          onClick={() => handleEdit(item)}
        />
      );
    }

    return (
      <div
        style={{
          display: "flex",
          gap: 8,
        }}
      >
        <DefaultButton
          disabled={isDisabled}
          className={`${styles.button} ${
            !isDisabled ? styles.activeButton : styles.disabledButton
          }`}
          style={{
            cursor: isDisabled ? "not-allowed" : "pointer",
          }}
          text="Save"
          onClick={() => handleApprovalAction(requestProcurement!)}
        />

        <DefaultButton
          className={styles.button}
          text="Cancel"
          onClick={handleCancel}
        />
      </div>
    );
  },
});
