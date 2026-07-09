export interface IApprovelInbox {
  getRequestUserIdSendEmail?: number | null;
  clearRequestId: () => void;
}

export interface IApprovalRequest {
  Id: number;
  Title: string;
  RequestTitle: string;
  ActionDate: string;
  Comments: string | null;
  Role: string;
  Status: string;
  StatusTitle: string;
  StatusId: number;
  StepOrder: number;
  RequestId: number;
  ApprovelId: number;
}
