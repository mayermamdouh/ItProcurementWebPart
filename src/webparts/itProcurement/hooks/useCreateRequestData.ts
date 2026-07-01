import { useEffect, useState } from "react";
import {
  IBusinessUnit,
  IBusinessUnitApprovers,
  IItem,
  IProcurementRequestsStatus,
  IUserInfo,
} from "../types/UserTypes";
import {
  getAllItems,
  getApprovelHistoryStatus,
  getBusinessUnitData,
  getCurrentUserAndManagers,
  getProcurementRequestsStatus,
} from "../services/UserRequests";

interface IUseCreateRequestData {
  items: IItem[];
  businessUnits: IBusinessUnit[];
  procurementStatuses: IProcurementRequestsStatus[];
  approvalStatuses: IProcurementRequestsStatus[];
  businessUnitApprovers: IBusinessUnitApprovers;
  user: IUserInfo | null;
  loading: boolean;
}

const emptyUser: IUserInfo = {
  Id: 0,
  Title: "",
  EMail: "",
};

const initialApprovers: IBusinessUnitApprovers = {
  DirectManager: emptyUser,
  SecondManager: emptyUser,
  BUManager: emptyUser,
  BUFinance: emptyUser,
  FinanceManager: emptyUser,
  ProcurementManager: emptyUser,
};

export const useCreateRequestData = (
  sp: any,
  context: any,
): IUseCreateRequestData => {
  const [items, setItems] = useState<IItem[]>([]);
  const [businessUnits, setBusinessUnits] = useState<IBusinessUnit[]>([]);
  const [procurementStatuses, setProcurementStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [approvalStatuses, setApprovalStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [businessUnitApprovers, setBusinessUnitApprovers] =
    useState<IBusinessUnitApprovers>(initialApprovers);

  const [user, setUser] = useState<IUserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          itemsData,
          businessUnitsData,
          procurementStatusesData,
          approvalStatusesData,
        ] = await Promise.all([
          getAllItems(sp),
          getBusinessUnitData(sp),
          getProcurementRequestsStatus(sp),
          getApprovelHistoryStatus(sp),
        ]);

        const { user, directManager, secondManager } =
          await getCurrentUserAndManagers(context, sp);

        setItems(itemsData ?? []);
        setBusinessUnits(businessUnitsData ?? []);
        setProcurementStatuses(procurementStatusesData ?? []);
        setApprovalStatuses(approvalStatusesData ?? []);
        setUser(user);

        setBusinessUnitApprovers((prev) => ({
          ...prev,
          DirectManager: directManager,
          SecondManager: secondManager,
        }));
      } catch (error) {
        console.error("Failed to load create request data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sp, context]);

  return {
    items,
    businessUnits,
    procurementStatuses,
    approvalStatuses,
    businessUnitApprovers,
    user,
    loading,
  };
};
