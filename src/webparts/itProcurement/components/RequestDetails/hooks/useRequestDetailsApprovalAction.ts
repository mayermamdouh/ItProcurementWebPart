import { useState } from "react";
import { IUseApprovalActionProps } from "../../../types/UserTypes";
import { useLookupContext } from "../../contexts/LookupContext";
import { processApprovalAction } from "../../helpers/approvalActionHelper";
import { useAppContext } from "../../contexts/AppContext";

export const useRequestDetailsApprovalAction = ({
  request,
  approvalHistory,
  updateApproval,
  setRefreshInbox,
  setOpenRequestDetails,
}: IUseApprovalActionProps) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const {
    procurementStatusesByCode,
    approvalStatusesByCode,
  } = useLookupContext();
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
        updateApproval,
        approvalStatusesByCode,
        procurementStatusesByCode,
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
