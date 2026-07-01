import { SPFI } from "@pnp/sp";

export interface IApprovelInbox {
  sp: SPFI;
  email: string;
  requestPageUrl: string;
  context: any;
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
  StatusTitle: string;
  StepOrder: number;
  RequestId: number;
  ApprovelId: number;
  StatusId: number;
}
