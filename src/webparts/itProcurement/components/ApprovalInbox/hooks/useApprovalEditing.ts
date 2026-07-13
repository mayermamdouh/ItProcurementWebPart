import { useMemo, useState } from "react";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { IUpdateApproval } from "../../../types/UserTypes";
import { useLookupContext } from "../../contexts/LookupContext";

export const useApprovalEditing = () => {
  const [editingRowId, setEditingRowId] = useState<number | null>(null);
  const { approvalStatuses } = useLookupContext();
  const [updateApproval, setUpdateApproval] = useState<IUpdateApproval>({
    historyId: 0,
    statusId: 0,
    statusTitle: "",
    comment: "",
    oldStatusId: 0,
    returnToId: 0,
    returnToName: "",
    returnToStep: 0,
    returnToHistoryId: 0,
  });

  const handleEdit = (item: IApprovalRequest) => {
    setEditingRowId(item.Id);

    setUpdateApproval({
      historyId: item.Id,
      statusId: item.StatusId,
      statusTitle: item.StatusTitle,
      comment: "",
      oldStatusId: item.StatusId,
      returnToId: 0,
      returnToName: "",
      returnToStep: 0,
      returnToHistoryId: 0,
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
      returnToId: 0,
      returnToName: "",
      returnToStep: 0,
      returnToHistoryId: 0,
    });
  };

  const isDisabled = useMemo(() => {
    const isReject =
      updateApproval.statusTitle === approvalStatuses.REJECTED.Title;

    const isReturned =
      updateApproval.statusTitle === approvalStatuses.RETURNED.Title;

    return (
      !updateApproval.historyId ||
      !updateApproval.statusId ||
      updateApproval.statusId === updateApproval.oldStatusId ||
      updateApproval.statusTitle === approvalStatuses.WAITING.Title ||
      (isReject && !updateApproval.comment.trim()) ||
      (isReturned &&
        (!updateApproval.comment.trim() || !updateApproval.returnToId))
    );
  }, [updateApproval, approvalStatuses]);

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
