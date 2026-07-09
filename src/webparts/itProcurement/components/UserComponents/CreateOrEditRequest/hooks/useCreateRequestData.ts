import { useEffect, useState } from "react";
import {
  IBusinessUnitApprovers,
  IItem,
  IUserInfo,
} from "../../../../types/UserTypes";

import { useAppContext } from "../../../contexts/AppContext";
import { getAllItems} from "../../../../services/lookupServices";
import { getCurrentUserAndManagers } from "../../../../services/userServices";
import { useLookupContext } from "../../../contexts/LookupContext";

const emptyUser: IUserInfo = {
  Id: 0,
  Title: "",
  EMail: "",
};

const useCreateRequestData = () => {
  const { sp, context } = useAppContext();
  const {
    procurementStatuses,
    approvalStatuses,
    businessUnits,
  } = useLookupContext();

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<IItem[]>([]);
  const [user, setUser] = useState<IUserInfo>(emptyUser);

  const [businessUnit, setBusinessUnit] = useState<IBusinessUnitApprovers>({
    DirectManager: emptyUser,
    SecondManager: emptyUser,
    BUManager: emptyUser,
    BUFinance: emptyUser,
    FinanceManager: emptyUser,
    ProcurementManager: emptyUser,
  });

  const loadData = async () => {
    setLoading(true);

    try {
      const [
        itemsData,
        currentUserData,
      ] = await Promise.all([
        getAllItems(sp),
        getCurrentUserAndManagers(context, sp),
      ]);

      setItems(itemsData ?? []);
      setUser(currentUserData?.user ?? emptyUser);
      setBusinessUnit((prev) => ({
        ...prev,
        DirectManager: currentUserData?.directManager ?? emptyUser,
        SecondManager: currentUserData?.secondManager ?? emptyUser,
      }));
    } catch (error) {
      console.error("Failed to load request data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    loading,
    items,
    businessUnits,
    procurementStatuses,
    approvalStatuses,
    businessUnit,
    setBusinessUnit,
    user,
    reload: loadData,
  };
};

export default useCreateRequestData;
