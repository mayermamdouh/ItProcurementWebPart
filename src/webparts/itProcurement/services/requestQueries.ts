import { SPFI } from "@pnp/sp";
import { IApprovalHistory, IUserRequest } from "../types/UserTypes";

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
        "Status/Id",
        "Status/Title",
        "Status/StatusCode",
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
      Status: item.Status?.StatusCode ?? "",
      StatusTitle: item.Status?.Title ?? "",
      StatusId: item.Status?.Id,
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
        "Status/Id",
        "Status/Title",
        "Status/StatusCode",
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
      Status: userRequests.Status?.StatusCode ?? "",
      StatusTitle: userRequests.Status?.Title ?? "",
      StatusId: userRequests.Status?.Id,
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
        "Status/Id",
        "Status/Title",
        "Status/StatusCode",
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
      Comments: item.Comments ? JSON.parse(item.Comments) : [],
      Approver: item.Approver?.Title ?? "",
      ApproverId: item.Approver?.Id,
      StatusTitle: item.Status?.Title,
      Status: item.Status?.StatusCode,
      StatusId: item.Status?.Id,
    }));
  } catch (e) {
    console.error("Error in get user approval history: ", e);
    return [];
  }
};
