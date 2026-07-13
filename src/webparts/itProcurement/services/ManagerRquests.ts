import { SPFI } from "@pnp/sp";
import { MSGraphClientV3 } from "@microsoft/sp-http";
import { IApprovalRequest } from "../types/ManagerTypes";

export const getUserDataFromSharepoint = async (sp: SPFI, email: string) => {
  try {
    const user = await sp.web.ensureUser(email);
    return user;
  } catch (err) {
    console.error("Error getting user from Graph:", err);
  }
};

export const UserApprovelRequests = async (
  sp: SPFI,
  userId: number,
): Promise<IApprovalRequest[]> => {
  try {
    const requests = await sp.web.lists
      .getByTitle("ApprovalHistory")
      .items.filter(`ApproverId eq ${userId}`)
      .select(
        "Id",
        "Title",
        "StepOrder",
        "Role",
        "ActionDate",
        "Comments",
        "Request/Id",
        "Request/Title",
        "Status/Id",
        "Status/Title",
        "Status/StatusCode",
        "Approver/Id",
        "Approver/Title",
      )
      .expand("Request", "Status", "Approver")();

    const mappedData = requests.map((item: any) => ({
      Id: item.Id,
      Title: item.Title,
      RequestTitle: item.Request?.Title ?? "",
      ActionDate: item.ActionDate,
      Comments: item.Comments ? JSON.parse(item.Comments) : [],
      Role: item.Role,
      Status: item.Status?.StatusCode ?? "",
      StatusTitle: item.Status?.Title ?? "",
      StepOrder: item.StepOrder,
      RequestId: item.Request?.Id,
      ApprovelId: item.Approver?.Id,
      StatusId: item.Status?.Id,
    }));

    return mappedData;
  } catch (e) {
    console.error("Error in user approvels request:", e);
    throw e;
  }
};

const updateCurrentApproval = async (
  approvalHistoryList: any,
  updateApproval: any,
) => {
  await approvalHistoryList.items.getById(updateApproval.historyId).update({
    StatusId: updateApproval.statusId,
    Comments: JSON.stringify(updateApproval.comments),
    ActionDate: new Date().toISOString(),
  });
};

const handleRejected = async (
  requestList: any,
  context: any,
  requestItemId: number,
  requestStatusId: number | undefined,
  requestPageUrl: string,
) => {
  await requestList.items.getById(requestItemId).update({
    CurrentStep: null,
    CurrentApproverId: null,
    StatusId: requestStatusId,
  });

  const requestItem = await requestList.items
    .getById(requestItemId)
    .select("EmployeeEmail")();

  await sendRequestResultEmail(
    context,
    requestItem.EmployeeEmail,
    "Rejected",
    requestItemId,
    requestPageUrl,
  );
};

const handleFinalApproval = async (
  requestList: any,
  context: any,
  requestItemId: number,
  requestStatusId: number | undefined,
  requestPageUrl: string,
) => {
  await requestList.items.getById(requestItemId).update({
    CurrentStep: null,
    CurrentApproverId: null,
    StatusId: requestStatusId,
  });

  const requestItem = await requestList.items
    .getById(requestItemId)
    .select("EmployeeEmail")();

  await sendRequestResultEmail(
    context,
    requestItem.EmployeeEmail,
    "Approved",
    requestItemId,
    requestPageUrl,
  );
};

const handleReturned = async (
  requestList: any,
  approvalHistoryList: any,
  sp: SPFI,
  context: any,
  requestItemId: number,
  requestPageUrl: string,
  updateApproval: any,
  pendingApprovalHistoryStatusId?: number,
) => {
  await requestList.items.getById(requestItemId).update({
    CurrentStep: updateApproval.returnToStep,
    CurrentApproverId: updateApproval.returnToId,
  });

  await approvalHistoryList.items
    .getById(updateApproval.returnToHistoryId)
    .update({
      StatusId: pendingApprovalHistoryStatusId,
    });

  const returnedUser = await sp.web.siteUsers.getById(
    updateApproval.returnToId,
  )();
  const message = `
  <p>Your procurement request has been returned to you for review.</p>`;
  await sendEmail(
    context,
    returnedUser.Email,
    requestItemId,
    requestPageUrl,
    message,
  );
};

const handleNextApproval = async (
  requestList: any,
  approvalHistoryList: any,
  sp: SPFI,
  context: any,
  requestItemId: number,
  requestPageUrl: string,
  updateApproval: any,
  pendingApprovalHistoryStatusId?: number,
) => {
  const returnedApproval = await approvalHistoryList.items
    .select(
      "Id",
      "StepOrder",
      "Approver/Id",
      "Approver/EMail",
      "Status/StatusCode",
    )
    .expand("Approver", "Status")
    .filter(`RequestId eq ${requestItemId} and Status/StatusCode eq 'RETURNED'`)
    .orderBy("StepOrder", true)();

  if (returnedApproval.length > 0) {
    const returnedItem = returnedApproval[0];

    await requestList.items.getById(requestItemId).update({
      CurrentStep: returnedItem.StepOrder,
      CurrentApproverId: returnedItem.Approver.Id,
    });

    await approvalHistoryList.items.getById(returnedItem.Id).update({
      StatusId: pendingApprovalHistoryStatusId,
    });
    const message = `
  <p>A procurement request has been returned to you for another review.</p>
  <p>Please review the updated request and continue the approval process.</p>
`;
    await sendEmail(
      context,
      returnedItem.Approver.EMail,
      requestItemId,
      requestPageUrl,
      message,
    );

    return;
  }

  const nextStep = updateApproval.CurrentStep + 1;

  const nextApproval = await approvalHistoryList.items
    .select("Id", "Approver/Id", "Approver/EMail")
    .expand("Approver")
    .filter(`RequestId eq ${requestItemId} and StepOrder eq ${nextStep}`)();

  if (nextApproval.length === 0) {
    return;
  }

  const nextApprovalItem = nextApproval[0];

  await requestList.items.getById(requestItemId).update({
    CurrentStep: nextStep,
    CurrentApproverId: nextApprovalItem.Approver.Id,
  });

  await approvalHistoryList.items.getById(nextApprovalItem.Id).update({
    StatusId: pendingApprovalHistoryStatusId,
  });
  const message = `
  <p>A procurement request is waiting for your approval.</p>
  <p>Please review the request and take the appropriate action.</p>
`;
  await sendEmail(
    context,
    nextApprovalItem.Approver.EMail,
    requestItemId,
    requestPageUrl,
    message,
  );
};

export const updateApprovelRequest = async (
  sp: SPFI,
  updateApproval: any,
  context: any,
  requestPageUrl: string,
  requestStatusId?: number,
  ifLastApprovel?: boolean,
  isRejected?: boolean,
  pendingApprovalHistoryStatusId?: number,
  isReturned?: boolean,
) => {
  try {
    // Update approval history
    const approvalHistoryList = sp.web.lists.getByTitle("ApprovalHistory");
    const requestList = sp.web.lists.getByTitle("ProcurementRequests");
    const requestItemId = updateApproval.requestId;

    await updateCurrentApproval(approvalHistoryList, updateApproval);
    switch (true) {
      case isRejected:
        return handleRejected(
          requestList,
          context,
          requestItemId,
          requestStatusId,
          requestPageUrl,
        );

      case ifLastApprovel:
        return handleFinalApproval(
          requestList,
          context,
          requestItemId,
          requestStatusId,
          requestPageUrl,
        );

      case isReturned:
        return handleReturned(
          requestList,
          approvalHistoryList,
          sp,
          context,
          requestItemId,
          requestPageUrl,
          updateApproval,
          pendingApprovalHistoryStatusId,
        );

      default:
        return handleNextApproval(
          requestList,
          approvalHistoryList,
          sp,
          context,
          requestItemId,
          requestPageUrl,
          updateApproval,
          pendingApprovalHistoryStatusId,
        );
    }
  } catch (err) {
    console.error("Error in update approval request:", err);
  }
};

export const sendEmail = async (
  context: any,
  approverEmail: string,
  requestId: number,
  requestPageUrl: string,
  message: string,
) => {
  const graphClient: MSGraphClientV3 =
    await context.msGraphClientFactory.getClient("3");

  // https://6svt7r.sharepoint.com/sites/ITProcurementApprovalCycle/_layouts/15/workbench.aspx
  try {
    if (!approverEmail) return;
    const requestLink = `${requestPageUrl}?requestId=${requestId}`;

    const emailPayload = {
      message: {
        subject: "Procurement Request",
        body: {
          contentType: "HTML",
          content: `
        <h2>📋 Procurement Request</h2>

        ${message}

        <br/>

        <a href="${requestLink}"
          style="
            display:inline-block;
            padding:10px 15px;
            background:#0078d4;
            color:#fff;
            text-decoration:none;
            border-radius:5px;
          ">
          Open Request
        </a>
      `,
        },
        toRecipients: [
          {
            emailAddress: {
              address: approverEmail,
            },
          },
        ],
      },
    };

    await graphClient
      .api("/users/procurement.approvals@6svt7r.onmicrosoft.com/sendMail")
      .post(emailPayload);
  } catch (error) {
    console.error("Email error:", error);
    throw error;
  }
};

export const sendRequestResultEmail = async (
  context: any,
  userEmail: string,
  status: "Approved" | "Rejected",
  requestId: number,
  requestPageUrl: string,
) => {
  const graphClient: MSGraphClientV3 =
    await context.msGraphClientFactory.getClient("3");

  const requestLink = `${requestPageUrl}?requestIdView=${requestId}`;

  const message = {
    message: {
      subject: `Procurement Request ${status}`,
      body: {
        contentType: "HTML",
        content: `
          <h2>Procurement Request ${status}</h2>

          <p>
            Your procurement request has been
            <strong>${status}</strong>.
          </p>

          <br/>

          <a href="${requestLink}"
             style="
                display:inline-block;
                padding:10px 15px;
                background:#0078d4;
                color:#fff;
                text-decoration:none;
                border-radius:5px;
             ">
             Open Request
          </a>
        `,
      },
      toRecipients: [
        {
          emailAddress: {
            address: userEmail,
          },
        },
      ],
    },
  };

  await graphClient
    .api("/users/procurement.approvals@6svt7r.onmicrosoft.com/sendMail")
    .post(message);
};
