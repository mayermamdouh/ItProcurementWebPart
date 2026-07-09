import { updateApprovelRequest } from "../../services/ManagerRquests";
import {
  IApprovalHistory,
  IStatusMap,
  IUserRequest,
} from "../../types/UserTypes";

interface Props {
  sp: any;
  context: any;
  requestPageUrl: string;
  request: IUserRequest;
  approvalHistory: IApprovalHistory[];
  updateApproval: any;
  approvalStatuses: IStatusMap;
  requestStatuses: IStatusMap;
}

export const processApprovalAction = async ({
  sp,
  context,
  requestPageUrl,
  request,
  approvalHistory,
  updateApproval,
  approvalStatuses,
  requestStatuses,
}: Props) => {
  const approvedStatus = requestStatuses.APPROVED;
  const rejectedStatus = requestStatuses.REJECTED;
  const pendingHistoryStatus = approvalStatuses.PENDING;

  const maxStep =
    approvalHistory.length > 0
      ? Math.max(...approvalHistory.map((x) => x.StepOrder))
      : 0;

  const nextApproval = approvalHistory.find(
    (x) => x.StepOrder === request.CurrentStep + 1,
  );

  const payload = {
    ...updateApproval,
    requestId: request.Id,
    CurrentStep: request.CurrentStep,
    nextApproverId: nextApproval?.ApproverId,
  };

  if (updateApproval.statusTitle === approvalStatuses.REJECTED.Title) {
    return updateApprovelRequest(
      sp,
      payload,
      context,
      requestPageUrl,
      undefined,
      false,
      true,
      rejectedStatus.Id,
    );
  }

  if (request.CurrentStep === maxStep) {
    return updateApprovelRequest(
      sp,
      payload,
      context,
      requestPageUrl,
      approvedStatus.Id,
      true,
    );
  }

  return updateApprovelRequest(
    sp,
    payload,
    context,
    requestPageUrl,
    undefined,
    false,
    undefined,
    undefined,
    pendingHistoryStatus.Id,
  );
};
