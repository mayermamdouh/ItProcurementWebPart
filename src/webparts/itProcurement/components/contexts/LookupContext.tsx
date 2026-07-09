import React, { createContext, useContext, useEffect, useState } from "react";

import { useAppContext } from "./AppContext";
import {
  IBusinessUnit,
  IProcurementRequestsStatus,
  IStatusMap,
} from "../../types/UserTypes";
import {
  getApprovelHistoryStatus,
  getBusinessUnitData,
  getProcurementRequestsStatus,
} from "../../services/lookupServices";

interface ILookupContext {
  procurementStatuses: IStatusMap;
  approvalStatuses: IStatusMap;
  businessUnits: IBusinessUnit[];
}

const LookupContext = createContext<ILookupContext | undefined>(undefined);

export const LookupProvider = ({ children }: { children: React.ReactNode }) => {
  const { sp } = useAppContext();
  const [procurementStatuses, setProcurementStatuses] = useState<IStatusMap>(
    {},
  );
  const [approvalStatuses, setApprovalStatuses] = useState<IStatusMap>({});
  const [businessUnits, setBusinessUnits] = useState<IBusinessUnit[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [requestStatusesData, approvalStatusesData, businessUnitsData] =
          await Promise.all([
            getProcurementRequestsStatus(sp),
            getApprovelHistoryStatus(sp),
            getBusinessUnitData(sp),
          ]);

        setProcurementStatuses(requestStatusesData ?? {});
        setApprovalStatuses(approvalStatusesData ?? {});
        setBusinessUnits(businessUnitsData ?? []);
      } catch (e) {
        console.error("Error in lookup context", e);
      }
    };

    loadData();
  }, [sp]);

  return (
    <LookupContext.Provider
      value={{
        procurementStatuses,
        approvalStatuses,
        businessUnits,
      }}
    >
      {children}
    </LookupContext.Provider>
  );
};

export const useLookupContext = () => {
  const context = useContext(LookupContext);

  if (!context) {
    throw new Error("useLookupContext must be used inside LookupProvider");
  }

  return context;
};
