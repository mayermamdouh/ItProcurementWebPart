import { SPFI } from "@pnp/sp";
import { IApprovalRequest } from "./ManagerTypes";
import { IDropdownOption } from "@fluentui/react";

export interface IMyRequests {
  setActiveView: (value: string) => void;
  setChoosenItem: (value: IUserRequest) => void;
  choosenItem: IUserRequest | null;
  refreshRequests: boolean;
  setRefreshRequests: React.Dispatch<React.SetStateAction<boolean>>;
  getRequestIdSendEmail: number | null;
  clearRequestId: () => void;
}

export interface ICreateRequests {
  setActiveView: (value: string) => void;
  activeView: string;

  choosenItem: IUserRequest | null;
  setRefreshRequests: React.Dispatch<React.SetStateAction<boolean>>;
  setChoosenItem: (value: IUserRequest | null) => void;
}

export interface IRequestDetails {
  openRequestDetails: boolean;
  requestDetails?: IUserRequest;
  requestFromProcurementData?: IUserRequest;
  requestFromArrovel?: IApprovalRequest;
  setRefreshInbox?: React.Dispatch<React.SetStateAction<boolean>>;
  setOpenRequestDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface IUserRequest {
  Id: number;
  Title: string;
  Status: number;
  RequestDate: string;
  SubmittedDate: string;
  Comment: string;
  TotalAmount: number;
  BusinessUnit: number;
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
  ItemId: number;
}

export interface ISelectedItem extends IItem {
  Quantity: number;
  LineTotal: number;
}

export interface IApprovalHistory {
  Id: number;
  StepOrder: number;
  Role: string;
  Comments: IComment[];
  Approver: string;
  ApproverId: number;
  Status: number;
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
  StatusCode: string;
  BackgroundColor: string;
  TextColor: string;
}

export interface IApproverRow {
  step: number;
  role: string;
  approver?: IUserInfo;
  status?: string;
  comment?: IComment[];
}

export interface IRequestInfoDisplayProps {
  request: any;
  approvalHistory: any[];
  getStatusProperties: () => React.ReactNode;
}

export interface IRequestFiltersProps {
  searchTitle: string;
  setSearchTitle: (value: string) => void;
  selectedStatus: string;
  setSelectedStatus: (value: string) => void;
  fromDate?: Date;
  setFromDate: (date: Date | undefined) => void;
  toDate?: Date;
  setToDate: (date: Date | undefined) => void;
  statusOptions: IDropdownOption[];
  onReset: () => void;
}

export interface IRequestDetailsViewProps {
  requestDetails: IUserRequest;
  openRequestDetails: boolean;
  setOpenRequestDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface ISaveDraftHandlerProps {
  sp: SPFI;
  choosenItem: any;
  draftedItems: IRequestItem[];
  selectedItems: ISelectedItem[];
  saveDraftData: ISaveDraftData;
  totalAmount: number;
  procurementStatusesByCode: IStatusCodeMap;
  user: IUserInfo;
  setRefreshRequests: (value: boolean) => void;
  setActiveView: (view: string) => void;
  resetForm: () => void;
  resetSelectedItems: () => void;
}

export interface ISubmitRequestHandlerProps extends ISaveDraftHandlerProps {
  sp: SPFI;
  context: any;
  requestPageUrl: string;

  approvalStatusesByCode: IStatusCodeMap;

  businessUnitsMap: IBusinessUnitMap;
  businessUnit: IBusinessUnitApprovers;
}

export interface IUseDraftRequestProps {
  choosenItem: any;
  setSaveDraftData: React.Dispatch<React.SetStateAction<ISaveDraftData>>;
  setSelectedItems: React.Dispatch<React.SetStateAction<ISelectedItem[]>>;
}

export interface ISelectedItemsTableProps {
  items: IItem[];
  onRemove: (itemId: number) => void;
  onQuantityChange: (itemId: number, quantity: number) => void;
}

export interface IItemSearchProps {
  searchText: string;
  filteredItems: IItem[];
  onSearchChange: (value: string) => void;
  onSelectItem: (item: IItem) => void;
}

export interface IApproverRow {
  step: number;
  role: string;
  approver?: IUserInfo;
}

export interface IApproversTableProps {
  selectedBusinessUnit?: IBusinessUnit;
  businessUnit: IBusinessUnitApprovers;
  totalAmount: number;
}

export interface IUseRequestDetailsProps {
  sp: any;
  request?: IUserRequest;
  requestId?: number;
}

export interface IComment {
  action: string;
  commentText: string;
  actionDate: string;
  fromApproverId?: number;
  toApproverId?: number;
  toApproverName?: string;
}

export interface IUpdateApproval {
  historyId: number;
  statusId: number;

  comment: string;
  oldStatusId: number;
  returnToId: number;
  returnToName: string;
  returnToStep: number;
  returnToHistoryId: number;
}

export interface IUseApprovalActionProps {
  sp: SPFI;
  context: any;
  requestPageUrl: string;
  request: IUserRequest;
  approvalHistory: IApprovalHistory[];
  updateApproval: IUpdateApproval;
  setRefreshInbox?: React.Dispatch<React.SetStateAction<boolean>>;
  setOpenRequestDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface IStatusCodeMap {
  [key: string]: IProcurementRequestsStatus;
}

export interface IStatusIdMap {
  [key: number]: IProcurementRequestsStatus;
}

export interface IBusinessUnitMap {
  [key: number]: IBusinessUnit;
}
