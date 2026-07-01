import { SPFI } from "@pnp/sp";
import { IApprovalRequest } from "./ManagerTypes";

export interface IUserPage {
  sp: SPFI;
  userDisplayEmail: string;
  context: any;
  requestPageUrl: string;
}

export interface IMyRequests {
  sp: SPFI;
  userEmail: string;
  context: any;
  setActiveView: (value: string) => void;
  setEditView: (value: boolean) => void;
  setChoosenItem: (value: IUserRequest) => void;
  choosenItem: IUserRequest | null;
  refreshRequests: boolean;
  setRefreshRequests: React.Dispatch<React.SetStateAction<boolean>>;
  getRequestIdSendEmail: number | null;
  clearRequestId: () => void;
}

export interface ICreateRequests {
  sp: SPFI;
  context: any;
  setActiveView: (value: string) => void;
  activeView: string;
  editView: boolean;
  choosenItem: IUserRequest | null;
  setRefreshRequests: React.Dispatch<React.SetStateAction<boolean>>;
  requestPageUrl: string;
}

export interface IRequestDetails {
  openRequestDetails: boolean;
  requestDetails?: IUserRequest;
  sp: SPFI;
  requestFromProcurementData?: IUserRequest;
  requestFromArrovel?: IApprovalRequest;
  setRefreshInbox?: React.Dispatch<React.SetStateAction<boolean>>;
  setOpenRequestDetails: React.Dispatch<React.SetStateAction<boolean>>;
  requestPageUrl?: string;
  context?: any;
}

export interface IUserRequest {
  Id: number;
  Title: string;
  Status: string;
  RequestDate: string;
  SubmittedDate: string;
  Comment: string;
  TotalAmount: number;
  BusinessUnit: string;
  BusinessUnitId: number;
  CurrentApprover: string;
  CurrentApproverId?: number;
  CurrentStep: number;
}

export interface IRequestItem {
  Id: number;
  Title: string;
  Quantity: number;
  UnitPrice: number;
  LineTotal: number;
  Item: string;
}

export interface ISelectedItem extends IItem {
  Quantity: number;
  LineTotal: number;
}

export interface IApprovalHistory {
  Id: number;
  StepOrder: number;
  Role: string;
  Comment: string;
  Approver: string;
  ApproverId: number;
  Status: string;
  StatusId: number;
}

export interface IItem {
  Id: number;
  Title: string;
  Description: string;
  UnitPrice: number;
}

export interface IUserInfo {
  Id: number;
  Title?: string;
  EMail?: string;
}

export interface IBusinessUnit {
  Id: number;
  Title: string;

  BUManager?: IUserInfo;
  BUFinance?: IUserInfo;
  FinanceManager?: IUserInfo;
  ProcurementManager?: IUserInfo;
}

export interface IBusinessUnitApprovers {
  DirectManager: IUserInfo;
  SecondManager: IUserInfo;
  BUManager: IUserInfo;
  BUFinance: IUserInfo;
  FinanceManager: IUserInfo;
  ProcurementManager: IUserInfo;
}

export interface ISaveDraftData {
  title: string;
  businessUnitId: number;
  comment: string;
}

export interface IProcurementRequestsStatus {
  Id: number;
  Title: string;
  BackgroundColor: string;
  TextColor: string;
}

export interface IApproverRow {
  step: number;
  role: string;
  approver?: IUserInfo;
  status?: string;
  comment?: string;
}