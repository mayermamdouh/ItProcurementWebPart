import { useState } from "react";
import { useLookupContext } from "../../contexts/LookupContext";
import { useAppContext } from "../../contexts/AppContext";
import { getUserRequestApprovalDetails } from "../../../services/requestQueries";
import { processApprovalAction } from "../../helpers/approvalActionHelper";
import { IUserRequest } from "../../../types/UserTypes";

interface IUpdateApproval {
  historyId: number;
  statusId: number;
  statusTitle: string;
  comment: string;
  oldStatusId: number;
}

interface IProps {
  updateApproval: IUpdateApproval;
  reloadInbox: () => Promise<void>;
  setRefreshInbox: React.Dispatch<React.SetStateAction<boolean>>;
  setEditingRowId: React.Dispatch<React.SetStateAction<number | null>>;
  handleCancel: () => void;
}

export const useApprovalAction = ({
  updateApproval,
  reloadInbox,
  setRefreshInbox,
  setEditingRowId,
  handleCancel,
}: IProps) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const { approvalStatuses, procurementStatuses } = useLookupContext();

  const [saving, setSaving] = useState(false);

  const handleApprovalAction = async (request: IUserRequest) => {
    try {
      setSaving(true);

      const history = await getUserRequestApprovalDetails(sp, request.Id);

      await processApprovalAction({
        sp,
        context,
        requestPageUrl,
        request,
        approvalHistory: history,
        updateApproval,
        approvalStatuses,
        requestStatuses: procurementStatuses,
      });

      await reloadInbox();

      setRefreshInbox((prev) => !prev);
      setEditingRowId(null);
      handleCancel();
    } catch (error) {
      console.error("Error in handleApprovalAction:", error);
    } finally {
      setSaving(false);
    }
  };

  return {
    saving,
    handleApprovalAction,
  };
};
