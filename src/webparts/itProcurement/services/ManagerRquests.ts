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
      Comments: item.Comments,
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

export const updateApprovelRequest = async (
  sp: SPFI,
  updateApprovel: any,
  context: any,
  requestPageUrl: string,
  requestApprovedStatusId?: number,
  ifLastApprovel?: boolean,
  isRejected?: boolean,
  requestRejectedStatusId?: number,
  pendingApprovalHistoryStatusId?: number | undefined,
) => {
  try {
    // Update approval history
    const approvalHistoryList = sp.web.lists.getByTitle("ApprovalHistory");
    const requestList = sp.web.lists.getByTitle("ProcurementRequests");
    const requestItemId = updateApprovel.requestId;

    await approvalHistoryList.items.getById(updateApprovel.historyId).update({
      StatusId: updateApprovel.statusId,
      Comments: updateApprovel.comment,
      ActionDate: new Date().toISOString(),
    });

    if (isRejected) {
      await requestList.items.getById(requestItemId).update({
        CurrentStep: null,
        CurrentApproverId: null,
        StatusId: requestRejectedStatusId,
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

      return;
    }

    // Final Approval
    if (ifLastApprovel) {
      await requestList.items.getById(requestItemId).update({
        CurrentStep: null,
        CurrentApproverId: null,
        StatusId: requestApprovedStatusId,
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

      return;
    }

    // Next Approver

    const nextStep = updateApprovel.CurrentStep + 1;

    await requestList.items.getById(requestItemId).update({
      CurrentStep: updateApprovel.CurrentStep + 1,
      CurrentApproverId: updateApprovel.nextApproverId,
    });

    const nextApproval = await approvalHistoryList.items.filter(
      `RequestId eq ${requestItemId} and StepOrder eq ${nextStep}`,
    )();

    if (nextApproval.length > 0) {
      await approvalHistoryList.items.getById(nextApproval[0].Id).update({
        StatusId: pendingApprovalHistoryStatusId,
      });
    }

    const nextApprover = await sp.web.siteUsers.getById(
      updateApprovel.nextApproverId,
    )();

    await sendApprovalEmail(
      context,
      nextApprover.Email,
      requestItemId,
      requestPageUrl,
    );
  } catch (err) {
    console.error("Error in update approval request:", err);
  }
};

export const sendApprovalEmail = async (
  context: any,
  approverEmail: string,
  requestId: number,
  requestPageUrl: string,
) => {
  const graphClient: MSGraphClientV3 =
    await context.msGraphClientFactory.getClient("3");

  // https://6svt7r.sharepoint.com/sites/ITProcurementApprovalCycle/_layouts/15/workbench.aspx
  try {
    if (!approverEmail) return;
    // `${context.pageContext.web.absoluteUrl}/SitePages/RequestDetails.aspx?requestId=123`
    const requestLink = `${requestPageUrl}?requestId=${requestId}`;

    const message = {
      message: {
        subject: `Procurement Request Awaiting Approval`,
        body: {
          contentType: "HTML",
          content: `
            <h2>📋 Procurement Request Approval</h2>
            <p>A procurement request is waiting for your approval.</p>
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
      .post(message);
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
