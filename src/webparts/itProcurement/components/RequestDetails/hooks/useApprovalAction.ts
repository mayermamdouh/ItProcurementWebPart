import { useState } from "react";
import { IUseApprovalActionProps } from "../../../types/UserTypes";
import { useLookupContext } from "../../contexts/LookupContext";
import { processApprovalAction } from "../../helpers/approvalActionHelper";

export const useApprovalAction = ({
  sp,
  context,
  requestPageUrl,
  request,
  approvalHistory,
  updateApprovel,
  setRefreshInbox,
  setOpenRequestDetails,
}: IUseApprovalActionProps) => {
  const { procurementStatuses, approvalStatuses } = useLookupContext();
  const [saving, setSaving] = useState(false);

  const handleApprovalAction = async () => {
    try {
      setSaving(true);
      await processApprovalAction({
        sp,
        context,
        requestPageUrl,
        request,
        approvalHistory,
        updateApproval: updateApprovel,
        approvalStatuses,
        requestStatuses: procurementStatuses,
      });

      setRefreshInbox?.((prev) => !prev);
      setOpenRequestDetails(false);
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
