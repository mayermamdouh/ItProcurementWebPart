import { useState } from "react";
import { useLookupContext } from "../../contexts/LookupContext";
import { useAppContext } from "../../contexts/AppContext";
import { getUserRequestApprovalDetails } from "../../../services/requestQueries";
import { processApprovalAction } from "../../helpers/approvalActionHelper";
import {
  IApprovalHistory,
  IUpdateApproval,
  IUserRequest,
} from "../../../types/UserTypes";

interface IProps {
  approvalHistoryMap: Record<number, IApprovalHistory[]>;
  updateApproval: IUpdateApproval;
  reloadInbox: () => Promise<void>;
  setRefreshInbox: React.Dispatch<React.SetStateAction<boolean>>;
  setEditingRowId: React.Dispatch<React.SetStateAction<number | null>>;
  handleCancel: () => void;
}

export const useApprovalInboxAction = ({
  approvalHistoryMap,
  updateApproval,
  reloadInbox,
  setRefreshInbox,
  setEditingRowId,
  handleCancel,
}: IProps) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const {
    approvalStatusesByCode,
    procurementStatusesByCode,
  } = useLookupContext();

  const [saving, setSaving] = useState(false);

  const handleApprovalAction = async (request: IUserRequest) => {
    try {
      setSaving(true);

      const history = approvalHistoryMap[request.Id];

      await processApprovalAction({
        sp,
        context,
        requestPageUrl,
        request,
        approvalHistory: history,
        updateApproval,
        approvalStatusesByCode,
        procurementStatusesByCode,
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
