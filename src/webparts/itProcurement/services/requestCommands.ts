import { SPFI } from "@pnp/sp";
import { sendEmail } from "./ManagerRquests";

const createApprovalHistory = async (
  sp: SPFI,
  requestId: number,
  totalAmount: number,
  approvalStatuses: any,
  businessUnits: any,
) => {
  const pendingStatus = approvalStatuses.PENDING.Id;
  const waitingStatus = approvalStatuses.WAITING.Id;

  const approvers = [
    {
      Role: "Direct Manager",
      ApproverId: businessUnits.DirectManager.Id,
      StatusId: pendingStatus,
    },
    {
      Role: "Second Manager",
      ApproverId: businessUnits.SecondManager.Id,
      StatusId: waitingStatus,
    },
    {
      Role: "BU Manager",
      ApproverId: businessUnits.BUManager.Id,
      StatusId: waitingStatus,
    },
    {
      Role: "Procurement Manager",
      ApproverId: businessUnits.ProcurementManager.Id,
      StatusId: waitingStatus,
    },
    {
      Role: "BU Finance",
      ApproverId: businessUnits.BUFinance.Id,
      StatusId: waitingStatus,
    },
    ...(totalAmount > 5000
      ? [
          {
            Role: "Finance Manager",
            ApproverId: businessUnits.FinanceManager.Id,
            StatusId: waitingStatus,
          },
        ]
      : []),
  ]
    .filter((x) => x.ApproverId > 0)
    .map((x, index) => ({
      ...x,
      StepOrder: index + 1,
    }));

  await Promise.all(
    approvers.map((approver) =>
      sp.web.lists.getByTitle("ApprovalHistory").items.add({
        Title: `Request ${requestId}`,
        RequestId: requestId,
        StepOrder: approver.StepOrder,
        Role: approver.Role,
        ApproverId: approver.ApproverId,
        Status: approver.StatusId,
        ActionDate: new Date(),
      }),
    ),
  );
};

export const saveAsDraft = async (
  sp: SPFI,
  saveDraftData: any,
  selectedItems: any,
  user: any,
) => {
  try {
    const request = await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.add({
        Title: saveDraftData.title,
        RequestDate: new Date(),
        BusinessUnit: saveDraftData.businessUnitId,
        TotalAmount: saveDraftData.totalAmount,
        EmployeeName: user.displayName,
        EmployeeEmail: user.mail,
        JobTitle: user.jobTitle,
        Department: user.department,
        Phone: user.mobilePhone,
        Comments: saveDraftData.comment,
        Status: saveDraftData.statusId,
        CurrentStep: 0,
      });

    const requestId = request.Id;

    await Promise.all(
      selectedItems.map((item: any) =>
        sp.web.lists.getByTitle("RequestItems").items.add({
          Title: item.Title,
          RequestId: requestId,
          ItemId: item.Id,
          Quantity: item.Quantity,
          UnitPrice: item.UnitPrice,
          LineTotal: item.LineTotal,
        }),
      ),
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const submitRequest = async (
  sp: SPFI,
  saveDraftData: any,
  selectedItems: any,
  user: any,
  businessUnits: any,
  context: any,
  requestPageUrl: string,
): Promise<void> => {

  try {
    const request = await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.add({
        Title: saveDraftData.title,

        RequestDate: new Date(),
        SubmittedDate: new Date(),

        BusinessUnit: saveDraftData.businessUnitId,

        TotalAmount: saveDraftData.totalAmount,

        EmployeeName: user.displayName,
        EmployeeEmail: user.mail,
        JobTitle: user.jobTitle,
        Department: user.department,
        Phone: user.mobilePhone || user.businessPhones?.[0] || "",
        Comments: saveDraftData.comment,
        Status: saveDraftData.statusId,
        CurrentStep: 1,
        CurrentApproverId: businessUnits.DirectManager.Id,
      });

    const requestId = request.Id;

    await Promise.all(
      selectedItems.map((item: any) =>
        sp.web.lists.getByTitle("RequestItems").items.add({
          Title: item.Title,
          RequestId: requestId,
          ItemId: item.Id,
          Quantity: item.Quantity,
          UnitPrice: item.UnitPrice,
          LineTotal: item.LineTotal,
        }),
      ),
    );

    await createApprovalHistory(
      sp,
      requestId,
      saveDraftData.totalAmount,
      saveDraftData.approvalStatusesByCode,
      businessUnits,
    );
    const message = `
  <p>A new procurement request has been submitted and is awaiting your approval.</p>
  <p>Please review the request and take the appropriate action.</p>
`;
    await sendEmail(
      context,
      businessUnits.DirectManager.EMail,
      requestId,
      requestPageUrl,
      message,
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const updateDraft = async (
  sp: SPFI,
  requestId: number,
  saveDraftData: any,
  draftedRequestItems: any[],
  selectedItems: any[],
) => {
  try {
    await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.getById(requestId)
      .update({
        Title: saveDraftData.title,
        BusinessUnit: saveDraftData.businessUnitId,
        TotalAmount: saveDraftData.totalAmount,
        Comments: saveDraftData.comment,
      });

    const itemsToDelete = draftedRequestItems.filter(
      (draftedItem) =>
        !selectedItems.some(
          (selectedItem) => selectedItem.Id === draftedItem.ItemId,
        ),
    );

    const itemsToAdd = selectedItems.filter(
      (selectedItem) =>
        !draftedRequestItems.some(
          (draftedItem) => draftedItem.ItemId === selectedItem.Id,
        ),
    );

    // Existing items with changed quantity/price/total
    const itemsToUpdate = selectedItems.filter((selectedItem) => {
      const draftedItem = draftedRequestItems.find(
        (item) => item.ItemId === selectedItem.Id,
      );

      if (!draftedItem) return false;

      return (
        draftedItem.Quantity !== selectedItem.Quantity ||
        draftedItem.UnitPrice !== selectedItem.UnitPrice ||
        draftedItem.LineTotal !== selectedItem.LineTotal
      );
    });

    // Delete removed items
    await Promise.all(
      itemsToDelete.map((item) =>
        sp.web.lists.getByTitle("RequestItems").items.getById(item.Id).delete(),
      ),
    );

    // Add new items
    await Promise.all(
      itemsToAdd.map((item) =>
        sp.web.lists.getByTitle("RequestItems").items.add({
          Title: item.Title,
          RequestId: requestId,
          ItemId: item.Id,
          Quantity: item.Quantity,
          UnitPrice: item.UnitPrice,
          LineTotal: item.LineTotal,
        }),
      ),
    );

    // Update existing items
    await Promise.all(
      itemsToUpdate.map((item) => {
        const draftedItem = draftedRequestItems.find(
          (drafted) => drafted.ItemId === item.Id,
        );

        return sp.web.lists
          .getByTitle("RequestItems")
          .items.getById(draftedItem.Id)
          .update({
            Quantity: item.Quantity,
            UnitPrice: item.UnitPrice,
            LineTotal: item.LineTotal,
          });
      }),
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const submitDraft = async (
  sp: SPFI,
  requestId: number,
  saveDraftData: any,
  draftedRequestItems: any[],
  selectedItems: any[],
  businessUnits: any,
  context: any,
  requestPageUrl: string,
): Promise<void> => {
  try {
    await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.getById(requestId)
      .update({
        Title: saveDraftData.title,
        SubmittedDate: new Date(),
        BusinessUnit: saveDraftData.businessUnitId,
        TotalAmount: saveDraftData.totalAmount,
        Comments: saveDraftData.comment,
        Status: saveDraftData.statusId,
        CurrentStep: 1,
        CurrentApproverId: businessUnits.DirectManager.Id,
      });

    const itemsToDelete = draftedRequestItems.filter(
      (draftedItem) =>
        !selectedItems.some(
          (selectedItem) => selectedItem.Id === draftedItem.ItemId,
        ),
    );

    const itemsToAdd = selectedItems.filter(
      (selectedItem) =>
        !draftedRequestItems.some(
          (draftedItem) => draftedItem.ItemId === selectedItem.Id,
        ),
    );

    await Promise.all(
      itemsToDelete.map((item) =>
        sp.web.lists.getByTitle("RequestItems").items.getById(item.Id).delete(),
      ),
    );

    await Promise.all(
      itemsToAdd.map((item) =>
        sp.web.lists.getByTitle("RequestItems").items.add({
          Title: item.Title,
          RequestId: requestId,
          ItemId: item.Id,
          Quantity: item.Quantity,
          UnitPrice: item.UnitPrice,
          LineTotal: item.LineTotal,
        }),
      ),
    );

    await createApprovalHistory(
      sp,
      requestId,
      saveDraftData.totalAmount,
      saveDraftData.approvalStatusesByCode,
      businessUnits,
    );
    const message = `
  <p>A new procurement request has been submitted as a drafted and is awaiting your sumbition</p>
  
`;
    await sendEmail(
      context,
      businessUnits.DirectManager.EMail,
      requestId,
      requestPageUrl,
      message,
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
};
