import { SPFI } from "@pnp/sp";
import {
  IBusinessUnit,
  IProcurementRequestsStatus,
  IStatusMap,
} from "../types/UserTypes";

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
export const getBusinessUnitData = async (
  sp: SPFI,
): Promise<IBusinessUnit[]> => {
  try {
    return await sp.web.lists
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
  } catch (e) {
    console.error("Error fetching business units", e);
    return [];
  }
};

export const getProcurementRequestsStatus = async (
  sp: SPFI,
): Promise<IStatusMap> => {
  try {
    const statuses = await sp.web.lists
      .getByTitle("ProcurementRequestsStatus")
      .items.select(
        "Id",
        "Title",
        "StatusCode",
        "BackgroundColor",
        "TextColor",
      )();

    return statuses.reduce<IStatusMap>((acc, item) => {
      acc[item.StatusCode] = {
        Id: item.Id,
        Title: item.Title,
        StatusCode: item.StatusCode,
        BackgroundColor: item.BackgroundColor,
        TextColor: item.TextColor,
      };

      return acc;
    }, {});
  } catch (e) {
    console.error("Error fetching procurement request statuses", e);
    return {};
  }
};

export const getApprovelHistoryStatus = async (
  sp: SPFI,
): Promise<IStatusMap> => {
  try {
    const statuses = await sp.web.lists
      .getByTitle("ApprovalHistoryStatus")
      .items.select(
        "Id",
        "Title",
        "StatusCode",
        "BackgroundColor",
        "TextColor",
      )();

    return statuses.reduce<IStatusMap>((acc, item) => {
      acc[item.StatusCode] = {
        Id: item.Id,
        Title: item.Title,
        StatusCode: item.StatusCode,
        BackgroundColor: item.BackgroundColor,
        TextColor: item.TextColor,
      };

      return acc;
    }, {});
  } catch (e) {
    console.error("Error fetching approval history statuses", e);
    return {};
  }
};
