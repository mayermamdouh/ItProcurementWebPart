import React, { createContext, useContext, useEffect, useState } from "react";

import { useAppContext } from "./AppContext";
import LoadingView from "../SharedComponents/components/LoadingView";
import {
  IBusinessUnitMap,
  IStatusCodeMap,
  IStatusIdMap,
} from "../../types/UserTypes";
import {
  getApprovelHistoryStatus,
  getBusinessUnitData,
  getProcurementRequestsStatus,
} from "../../services/lookupServices";

interface ILookupContext {
  procurementStatuses: IStatusIdMap;
  procurementStatusesByCode: IStatusCodeMap;

  approvalStatuses: IStatusIdMap;
  approvalStatusesByCode: IStatusCodeMap;

  businessUnitsMap: IBusinessUnitMap;
}

const LookupContext = createContext<ILookupContext | undefined>(undefined);

export const LookupProvider = ({ children }: { children: React.ReactNode }) => {
  const { sp } = useAppContext();

  const [contextLoading, setContextLoading] = useState(true);

  const [procurementStatuses, setProcurementStatuses] = useState<IStatusIdMap>(
    {},
  );

  const [procurementStatusesByCode, setProcurementStatusesByCode] =
    useState<IStatusCodeMap>({});

  const [approvalStatuses, setApprovalStatuses] = useState<IStatusIdMap>({});

  const [approvalStatusesByCode, setApprovalStatusesByCode] =
    useState<IStatusCodeMap>({});

  const [businessUnitsMap, setBusinessUnitsMap] = useState<IBusinessUnitMap>(
    {},
  );

  useEffect(() => {
    const loadData = async () => {
      setContextLoading(true);

      try {
        const [requestStatusesData, approvalStatusesData, businessUnitsData] =
          await Promise.all([
            getProcurementRequestsStatus(sp),
            getApprovelHistoryStatus(sp),
            getBusinessUnitData(sp),
          ]);

        const procurementById: IStatusIdMap = {};
        const procurementByCode: IStatusCodeMap = {};

        requestStatusesData.forEach((status) => {
          procurementById[status.Id] = status;
          procurementByCode[status.StatusCode] = status;
        });

        setProcurementStatuses(procurementById);
        setProcurementStatusesByCode(procurementByCode);

        const approvalById: IStatusIdMap = {};
        const approvalByCode: IStatusCodeMap = {};

        approvalStatusesData.forEach((status) => {
          approvalById[status.Id] = status;
          approvalByCode[status.StatusCode] = status;
        });

        setApprovalStatuses(approvalById);
        setApprovalStatusesByCode(approvalByCode);

        const businessUnitMap: IBusinessUnitMap = {};

        businessUnitsData.forEach((businessUnit) => {
          businessUnitMap[businessUnit.Id] = businessUnit;
        });

        setBusinessUnitsMap(businessUnitMap);
      } catch (e) {
        console.error("Error in lookup context", e);
      } finally {
        setContextLoading(false);
      }
    };

    loadData();
  }, [sp]);

  if (contextLoading) {
    return <LoadingView />;
  }

  return (
    <LookupContext.Provider
      value={{
        procurementStatuses,
        procurementStatusesByCode,
        approvalStatuses,
        approvalStatusesByCode,
        businessUnitsMap,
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
