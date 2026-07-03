import { SPFI } from "@pnp/sp";
import { MSGraphClientV3 } from "@microsoft/sp-http";
import {
  IApprovalHistory,
  IBusinessUnit,
  IProcurementRequestsStatus,
  IUserRequest,
} from "../types/UserTypes";
import { sendApprovalEmail } from "./ManagerRquests";

export const getUsersRequests = async (sp: SPFI, userEmail: string) => {
  try {
    const userRequests = await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.select(
        "Id",
        "Title",
        "RequestDate",
        "SubmittedDate",
        "TotalAmount",
        "Comments",
        "Status/Title",
        "CurrentApprover/Title",
        "CurrentStep",
        "BusinessUnit/Title",
        "BusinessUnit/Id",
      )
      .expand("BusinessUnit", "CurrentApprover", "Status")
      .filter(`EmployeeEmail eq '${userEmail}'`)();

    const mappedData = userRequests.map((item) => ({
      Id: item.Id,
      Title: item.Title,
      Status: item.Status?.Title ?? "",
      Comment: item.Comments ?? "",
      RequestDate: item.RequestDate ? item.RequestDate.split("T")[0] : "",
      SubmittedDate: item.SubmittedDate ? item.SubmittedDate.split("T")[0] : "",
      TotalAmount: item.TotalAmount,
      BusinessUnit: item.BusinessUnit?.Title ?? "",
      BusinessUnitId: item.BusinessUnit?.Id,
      CurrentApprover: item.CurrentApprover?.Title ?? "",
      CurrentStep: item.CurrentStep,
    }));

    return mappedData;
  } catch (e) {
    console.error("Error fetching user requests: ", e);
  }
};

export const getSingleRequest = async (
  sp: SPFI,
  requestId: number,
): Promise<IUserRequest> => {
  try {
    const userRequests = await sp.web.lists
      .getByTitle("ProcurementRequests")
      .items.getById(requestId)
      .select(
        "Id",
        "Title",
        "RequestDate",
        "SubmittedDate",
        "TotalAmount",
        "Comments",
        "Status/Title",
        "CurrentApprover/Title",
        "CurrentApprover/Id",
        "CurrentStep",
        "BusinessUnit/Title",
        "BusinessUnit/Id",
      )
      .expand("BusinessUnit", "CurrentApprover", "Status")();

    const mappedData = {
      Id: userRequests.Id,
      Title: userRequests.Title,
      Status: userRequests.Status?.Title ?? "",
      Comment: userRequests.Comments ?? "",
      RequestDate: userRequests.RequestDate
        ? userRequests.RequestDate.split("T")[0]
        : "",
      SubmittedDate: userRequests.SubmittedDate
        ? userRequests.SubmittedDate.split("T")[0]
        : "",
      TotalAmount: userRequests.TotalAmount,
      BusinessUnit: userRequests.BusinessUnit?.Title ?? "",
      BusinessUnitId: userRequests.BusinessUnit?.Id,
      CurrentApprover: userRequests.CurrentApprover?.Title ?? "",
      CurrentApproverId: userRequests.CurrentApprover?.Id,
      CurrentStep: userRequests.CurrentStep,
    };

    return mappedData;
  } catch (e) {
    console.error("Error in get single request:", e);
    throw e;
  }
};

export const getUserRquestItems = async (sp: SPFI, requestId: number) => {
  try {
    const items = await sp.web.lists
      .getByTitle("RequestItems")
      .items.select(
        "Id",
        "Title",
        "Quantity",
        "UnitPrice",
        "LineTotal",
        "Item/Title",
        "Item/Id",
      )
      .expand("Item")
      .filter(`Request eq '${requestId}'`)();

    return items.map((item) => ({
      Id: item.Id,
      Title: item.Title,
      Quantity: item.Quantity,
      UnitPrice: item.UnitPrice,
      LineTotal: item.LineTotal,
      Item: item.Item?.Title ?? "",
      ItemId: item.Item?.Id,
    }));
  } catch (e) {
    console.error("error fetch reequest items", e);
  }
};

export const getUserRequestApprovalDetails = async (
  sp: SPFI,
  requestId: number,
): Promise<IApprovalHistory[]> => {
  try {
    const approvalHistory = await sp.web.lists
      .getByTitle("ApprovalHistory")
      .items.select(
        "Id",
        "RequestId",
        "StepOrder",
        "Role",
        "Comments",
        "Status/Title",
        "Status/Id",
        "Approver/Title",
        "Approver/Id",
      )
      .expand("Status", "Approver")
      .filter(`RequestId eq ${requestId}`)
      .orderBy("StepOrder")();

    return approvalHistory.map((item) => ({
      Id: item.Id,
      StepOrder: item.StepOrder,
      Role: item.Role,
      Comment: item.Comments,
      Approver: item.Approver?.Title ?? "",
      ApproverId: item.Approver?.Id,
      Status: item.Status?.Title,
      StatusId: item.Status?.Id,
    }));
  } catch (e) {
    console.error("Error in get user approval history: ", e);
    return [];
  }
};

export const getUserDataFromGraph = async (context: any) => {
  try {
    const client: MSGraphClientV3 =
      await context.msGraphClientFactory.getClient("3");
    const user = client
      .api("/me")
      .select("displayName,mail,jobTitle,department,mobilePhone")
      .get();
    return user;
  } catch (err) {
    console.error("Error getting user from Graph:", err);
  }
};

export const getCurrentUserAndManagers = async (
  context: any,
  sp: SPFI,
): Promise<any> => {
  try {
    const client: MSGraphClientV3 =
      await context.msGraphClientFactory.getClient("3");

    const [directManager, userdata] = await Promise.all([
      client.api("/me/manager").get(),
      getUserDataFromGraph(context),
    ]);

    const directSpUser = await sp.web.ensureUser(directManager.mail);

    const directMapped = {
      Id: directSpUser.Id,
      Title: directSpUser.Title,
      EMail: directManager.mail,
    };

    let secondMapped = {
      Id: 0,
      Title: "",
      EMail: "",
    };

    try {
      const secondManager = await client
        .api(`/users/${directManager.id}/manager`)
        .get();

      const secondSpUser = await sp.web.ensureUser(secondManager.mail);

      secondMapped = {
        Id: secondSpUser.Id,
        Title: secondSpUser.Title,
        EMail: secondManager.mail,
      };
    } catch {
      console.error("No second manager found");
    }

    return {
      user: userdata,
      directManager: directMapped,
      secondManager: secondMapped,
    };
  } catch (error) {
    console.error("Error getting user from Graph:", error);

    return {
      user: null,
      directManager: {
        Id: 0,
        Title: "",
        EMail: "",
      },
      secondManager: {
        Id: 0,
        Title: "",
        EMail: "",
      },
    };
  }
};

export const getAllItems = async (sp: SPFI) => {
  try {
    const items = await sp.web.lists
      .getByTitle("ProcurementItems")
      .items.select("Id", "Title", "ItemCode", "Description", "UnitPrice")();
    return items;
  } catch (e) {
    console.error("Error fetch items :", e);
  }
};

export const getSingleItem = async (sp: SPFI, itemId: number) => {
  try {
    const items = await sp.web.lists
      .getByTitle("ProcurementItems")
      .items.getById(itemId)
      .select("Id", "Title", "ItemCode", "Description", "UnitPrice")();
    return items;
  } catch (e) {
    console.error("Error fetch single item :", e);
  }
};

export const getBusinessUnitData = async (sp: SPFI) => {
  try {
    const businessUnits = await sp.web.lists
      .getByTitle("BusinessUnits")
      .items.select(
        "Id",
        "Title",
        "BUManager/Id",
        "BUManager/Title",
        "BUManager/EMail",
        "BUFinance/Id",
        "BUFinance/Title",
        "BUFinance/EMail",
        "FinanceManager/Id",
        "FinanceManager/Title",
        "FinanceManager/EMail",
        "ProcurementManager/Id",
        "ProcurementManager/Title",
        "ProcurementManager/EMail",
      )
      .expand("BUManager", "BUFinance", "FinanceManager", "ProcurementManager")<
      IBusinessUnit[]
    >();

    return businessUnits;
  } catch (e) {
    console.error("Error in get business unit data", e);
  }
};

let statusesCache: IProcurementRequestsStatus[] | null = null;
export const getProcurementRequestsStatus = async (sp: SPFI) => {
  if (statusesCache) {
    return statusesCache;
  }

  try {
    const statuses = await sp.web.lists
      .getByTitle("ProcurementRequestsStatus")
      .items.select("Id", "Title", "BackgroundColor", "TextColor")();

    statusesCache = statuses.map((item) => ({
      Id: item.Id,
      Title: item.Title,
      BackgroundColor: item.BackgroundColor,
      TextColor: item.TextColor,
    }));

    return statusesCache;
  } catch (e) {
    console.error("Error in get business unit data", e);
  }
};

let statusesApprovelCache: IProcurementRequestsStatus[] | null = null;
export const getApprovelHistoryStatus = async (sp: SPFI) => {
  if (statusesApprovelCache) {
    return statusesApprovelCache;
  }

  try {
    const statuses = await sp.web.lists
      .getByTitle("ApprovalHistoryStatus")
      .items.select("Id", "Title", "BackgroundColor", "TextColor")();

    statusesApprovelCache = statuses.map((item) => ({
      Id: item.Id,
      Title: item.Title,
      BackgroundColor: item.BackgroundColor,
      TextColor: item.TextColor,
    }));

    return statusesApprovelCache;
  } catch (e) {
    console.error("Error in get business unit data", e);
  }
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
        BusinessUnitId: saveDraftData.businessUnitId,

        TotalAmount: saveDraftData.totalAmount,

        EmployeeName: user.displayName,
        EmployeeEmail: user.mail,
        JobTitle: user.jobTitle,
        Department: user.department,
        Phone: user.mobilePhone,

        Comments: saveDraftData.comment,
        StatusId: saveDraftData.statusId,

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

        BusinessUnitId: saveDraftData.businessUnitId,

        TotalAmount: saveDraftData.totalAmount,

        EmployeeName: user.displayName,
        EmployeeEmail: user.mail,
        JobTitle: user.jobTitle,
        Department: user.department,
        Phone: user.mobilePhone || user.businessPhones?.[0] || "",
        Comments: saveDraftData.comment,
        StatusId: saveDraftData.statusId,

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

    const pendingStatus = saveDraftData.approvalStatuses.find(
      (item: any) => item.Title === "Pending",
    ).Id;

    const waitingStatus = saveDraftData.approvalStatuses.find(
      (item: any) => item.Title === "Waiting",
    ).Id;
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

      ...(saveDraftData.totalAmount > 5000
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
          StatusId: approver.StatusId,

          ActionDate: new Date(),
        }),
      ),
    );
    await sendApprovalEmail(
      context,
      businessUnits.DirectManager.EMail,
      requestId,
      requestPageUrl,
    );
  } catch (error) {
    console.error(error);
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
        BusinessUnitId: saveDraftData.businessUnitId,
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
        BusinessUnitId: saveDraftData.businessUnitId,
        TotalAmount: saveDraftData.totalAmount,
        Comments: saveDraftData.comment,
        StatusId: saveDraftData.statusId,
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

    const pendingStatus = saveDraftData.approvalStatuses.find(
      (item: any) => item.Title === "Pending",
    ).Id;

    const waitingStatus = saveDraftData.approvalStatuses.find(
      (item: any) => item.Title === "Waiting",
    ).Id;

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

      ...(saveDraftData.totalAmount > 5000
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
          StatusId: saveDraftData.approvelStatusId,

          ActionDate: new Date(),
        }),
      ),
    );
    await sendApprovalEmail(
      context,
      businessUnits.DirectManager.EMail,
      requestId,
      requestPageUrl,
    );
  } catch (error) {
    console.error(error);
  }
};
