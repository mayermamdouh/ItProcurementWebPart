import {
  saveAsDraft,
  submitDraft,
  submitRequest,
  updateDraft,
} from "../../../../services/requestCommands";
import {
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
  businessUnits: any[],
  businessUnitId: number,
) => businessUnits.find((bu) => bu.Id === businessUnitId);

export const saveDraftHandler = async ({
  sp,
  choosenItem,
  draftedItems,
  selectedItems,
  saveDraftData,
  totalAmount,
  procurementStatuses,
  user,
  setRefreshRequests,
  setActiveView,
  resetForm,
  resetSelectedItems,
}: ISaveDraftHandlerProps) => {
  const draftStatus = procurementStatuses["DRAFT"];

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
  procurementStatuses,
  approvalStatuses,
  businessUnits,
  businessUnit,
  user,
  setRefreshRequests,
  setActiveView,
  resetForm,
  resetSelectedItems,
}: ISubmitRequestHandlerProps) => {
  const pendingStatus = procurementStatuses["PENDING"];

  const selectedBU = getSelectedBusinessUnit(
    businessUnits,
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
        approvalStatuses,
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
        approvalStatuses,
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
