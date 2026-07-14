import { updateApprovelRequest } from "../../services/ManagerRquests";
import {
  IApprovalHistory,
  IStatusCodeMap,
  IUserRequest,
} from "../../types/UserTypes";

interface Props {
  sp: any;
  context: any;
  requestPageUrl: string;
  request: IUserRequest;
  approvalHistory: IApprovalHistory[];
  updateApproval: any;
  approvalStatusesByCode: IStatusCodeMap;
  procurementStatusesByCode: IStatusCodeMap;
}

export const processApprovalAction = async ({
  sp,
  context,
  requestPageUrl,
  request,
  approvalHistory,
  updateApproval,
  approvalStatusesByCode,
  procurementStatusesByCode,
}: Props) => {
  const isRejected =
    updateApproval.statusId === approvalStatusesByCode.REJECTED.Id;

  const isReturned =
    updateApproval.statusId === approvalStatusesByCode.RETURNED.Id;

  const approvedRequestStatus = procurementStatusesByCode.APPROVED;
  const rejectedRequestStatus = procurementStatusesByCode.REJECTED;
  const pendingHistoryStatus = approvalStatusesByCode.PENDING;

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

  const comments = [...currentComments];

  if (updateApproval.comment.trim()) {
    comments.push({
      action:
        approvalStatusesByCode[
          Object.keys(approvalStatusesByCode).find(
            (key) => approvalStatusesByCode[key].Id === updateApproval.statusId,
          )!
        ]?.Title ?? "",
      commentText: updateApproval.comment.trim(),
      ...(isReturned && {
        fromApproverId: request.CurrentApproverId,
        toApproverId: updateApproval.returnToId,
        toApproverName: updateApproval.returnToName,
      }),
      actionDate: new Date().toISOString(),
    });
  }

  const payload = {
    ...updateApproval,
    comments,
    requestId: request.Id,
    CurrentStep: request.CurrentStep,
    nextApproverId: nextApprovalStep?.ApproverId,
  };

  let requestStatusId: number | undefined;
  let isCompleted = false;
  let isRejectedFlow = false;
  let historyStatusId: number | undefined;
  let isReturnedFlow = false;
  const returnedStatusId = approvalStatusesByCode.RETURNED.Id;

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
    returnedStatusId,
    requestStatusId,
    isCompleted,
    isRejectedFlow,
    historyStatusId,
    isReturnedFlow,
  );
};
