import { SPFI } from "@pnp/sp";
import { MSGraphClientV3 } from "@microsoft/sp-http";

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
