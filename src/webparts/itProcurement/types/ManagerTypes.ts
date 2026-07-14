export interface IApprovelInbox {
  getRequestUserIdSendEmail?: number | null;
  clearRequestId: () => void;
}

export interface IApprovalRequest {
  Id: number;
  Title: string;
  ActionDate: string;
  Comments: string | null;
  Role: string;
  Status: number;
  StepOrder: number;
  RequestId: number;
  ApprovelId: number;
}
