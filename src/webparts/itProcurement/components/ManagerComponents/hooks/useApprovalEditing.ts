import { useMemo, useState } from "react";
import { IApprovalRequest } from "../../../types/ManagerTypes";

export const useApprovalEditing = () => {
  const [editingRowId, setEditingRowId] = useState<number | null>(null);

  const [updateApproval, setUpdateApproval] = useState({
    historyId: 0,
    statusId: 0,
    statusTitle: "",
    comment: "",
    oldStatusId: 0,
  });

  const handleEdit = (item: IApprovalRequest) => {
    setEditingRowId(item.Id);

    setUpdateApproval({
      historyId: item.Id,
      statusId: item.StatusId,
      statusTitle: item.StatusTitle,
      comment: item.Comments ?? "",
      oldStatusId: item.StatusId,
    });
  };

  const handleCancel = () => {
    setEditingRowId(null);

    setUpdateApproval({
      historyId: 0,
      statusId: 0,
      statusTitle: "",
      comment: "",
      oldStatusId: 0,
    });
  };

  const isDisabled = useMemo(() => {
    const isReject = updateApproval.statusTitle === "Rejected";

    return (
      !updateApproval.historyId ||
      !updateApproval.statusId ||
      updateApproval.statusId === updateApproval.oldStatusId ||
      updateApproval.statusTitle === "Waiting" ||
      (isReject && !updateApproval.comment.trim())
    );
  }, [updateApproval]);

  return {
    editingRowId,
    updateApproval,
    setUpdateApproval,
    handleEdit,
    handleCancel,
    isDisabled,
    setEditingRowId,
  };
};
