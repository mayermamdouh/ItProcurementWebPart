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
  const isRejected =
    updateApproval.statusTitle === approvalStatuses.REJECTED.Title;

  const isReturned =
    updateApproval.statusTitle === approvalStatuses.RETURNED.Title;

  const approvedRequestStatus = requestStatuses.APPROVED;
  const rejectedRequestStatus = requestStatuses.REJECTED;
  const pendingHistoryStatus = approvalStatuses.PENDING;

  const lastStepOrder =
    approvalHistory.length > 0
      ? Math.max(...approvalHistory.map((item) => item.StepOrder))
      : 0;

  const isLastStep = request.CurrentStep === lastStepOrder;

  const nextApprovalStep = approvalHistory.find(
    (item) => item.StepOrder === request.CurrentStep + 1,
  );

  const currentComments =
    approvalHistory.find((item) => item.Id === updateApproval.historyId)
      ?.Comments ?? [];

  const newComment = {
    action: updateApproval.statusTitle,
    commentText: updateApproval.comment,
    fromApproverId: isReturned ? request.CurrentApproverId : undefined,
    toApproverId: isReturned ? updateApproval.returnToId : undefined,
    toApproverName: isReturned ? updateApproval.returnToName : undefined,
    actionDate: new Date().toISOString(),
  };

  const payload = {
    ...updateApproval,
    comments: [...currentComments, newComment],
    requestId: request.Id,
    CurrentStep: request.CurrentStep,
    nextApproverId: nextApprovalStep?.ApproverId,
  };

  let requestStatusId: number | undefined;
  let isCompleted = false;
  let isRejectedFlow = false;
  let historyStatusId: number | undefined;
  let isReturnedFlow = false;

  switch (true) {
    case isRejected:
      requestStatusId = rejectedRequestStatus.Id;
      isRejectedFlow = true;
      break;

    case isReturned:
      isReturnedFlow = true;
      historyStatusId = pendingHistoryStatus.Id;
      break;

    case isLastStep:
      requestStatusId = approvedRequestStatus.Id;
      isCompleted = true;
      break;

    default:
      historyStatusId = pendingHistoryStatus.Id;
      break;
  }

  return updateApprovelRequest(
    sp,
    payload,
    context,
    requestPageUrl,
    requestStatusId,
    isCompleted,
    isRejectedFlow,
    historyStatusId,
    isReturnedFlow,
  );
};
