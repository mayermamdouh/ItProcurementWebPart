import { useMemo, useState } from "react";
import { IApprovalRequest } from "../../../types/ManagerTypes";
import { IUpdateApproval } from "../../../types/UserTypes";
import { useLookupContext } from "../../contexts/LookupContext";

export const useApprovalEditing = () => {
  const [editingRowId, setEditingRowId] = useState<number | null>(null);
  const {  approvalStatusesByCode } = useLookupContext();
  const [updateApproval, setUpdateApproval] = useState<IUpdateApproval>({
    historyId: 0,
    statusId: 0,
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
      statusId: item.Status,
      comment: "",
      oldStatusId: item.Status,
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
      updateApproval.statusId === approvalStatusesByCode.REJECTED.Id;

    const isReturned =
      updateApproval.statusId === approvalStatusesByCode.RETURNED.Id;

    return (
      !updateApproval.historyId ||
      !updateApproval.statusId ||
      updateApproval.statusId === updateApproval.oldStatusId ||
      updateApproval.statusId === approvalStatusesByCode.WAITING.Id ||
      (isReject && !updateApproval.comment.trim()) ||
      (isReturned &&
        (!updateApproval.comment.trim() || !updateApproval.returnToId))
    );
  }, [updateApproval, approvalStatusesByCode]);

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
