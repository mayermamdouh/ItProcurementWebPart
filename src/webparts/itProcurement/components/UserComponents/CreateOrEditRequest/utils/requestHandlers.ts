import {
  saveAsDraft,
  submitDraft,
  submitRequest,
  updateDraft,
} from "../../../../services/requestCommands";
import {
  IBusinessUnit,
  IBusinessUnitMap,
  ISaveDraftHandlerProps,
  ISubmitRequestHandlerProps,
  IUserInfo,
} from "../../../../types/UserTypes";

const mapUser = (user?: IUserInfo): IUserInfo => ({
  Id: user?.Id ?? 0,
  Title: user?.Title ?? "",
  EMail: user?.EMail ?? "",
});

const getSelectedBusinessUnit = (
  businessUnitsMap: IBusinessUnitMap,
  businessUnitId: number,
): IBusinessUnit | undefined => businessUnitsMap[businessUnitId];

export const saveDraftHandler = async ({
  sp,
  choosenItem,
  draftedItems,
  selectedItems,
  saveDraftData,
  totalAmount,
  procurementStatusesByCode,
  user,
  setRefreshRequests,
  setActiveView,
  resetForm,
  resetSelectedItems,
}: ISaveDraftHandlerProps) => {
  const draftStatus = procurementStatusesByCode.DRAFT;

  if (choosenItem) {
    await updateDraft(
      sp,
      choosenItem.Id,
      { ...saveDraftData, totalAmount },
      draftedItems,
      selectedItems,
    );
  } else {
    await saveAsDraft(
      sp,
      {
        ...saveDraftData,
        totalAmount,
        statusId: draftStatus?.Id ?? 0,
      },
      selectedItems,
      user,
    );
  }

  setRefreshRequests(true);
  setActiveView("MyRequests");

  resetForm();
  resetSelectedItems();
};

export const submitRequestHandler = async ({
  sp,
  context,
  requestPageUrl,
  choosenItem,
  draftedItems,
  selectedItems,
  saveDraftData,
  totalAmount,
  procurementStatusesByCode,
  approvalStatusesByCode,
  businessUnitsMap,
  businessUnit,
  user,
  setRefreshRequests,
  setActiveView,
  resetForm,
  resetSelectedItems,
}: ISubmitRequestHandlerProps) => {
  const pendingStatus = procurementStatusesByCode.PENDING;

  const selectedBU = getSelectedBusinessUnit(
    businessUnitsMap,
    saveDraftData.businessUnitId,
  );

  const approvers = {
    ...businessUnit,
    BUManager: mapUser(selectedBU?.BUManager),
    BUFinance: mapUser(selectedBU?.BUFinance),
    FinanceManager: mapUser(selectedBU?.FinanceManager),
    ProcurementManager: mapUser(selectedBU?.ProcurementManager),
  };

  if (choosenItem) {
    await submitDraft(
      sp,
      choosenItem.Id,
      {
        ...saveDraftData,
        totalAmount,
        statusId: pendingStatus?.Id ?? 0,
        approvalStatusesByCode,
      },
      draftedItems,
      selectedItems,
      approvers,
      context,
      requestPageUrl,
    );
  } else {
    await submitRequest(
      sp,
      {
        ...saveDraftData,
        totalAmount,
        statusId: pendingStatus?.Id ?? 0,
        approvalStatusesByCode,
      },
      selectedItems,
      user,
      approvers,
      context,
      requestPageUrl,
    );
  }

  setRefreshRequests(true);
  setActiveView("MyRequests");

  resetForm();
  resetSelectedItems();
};
