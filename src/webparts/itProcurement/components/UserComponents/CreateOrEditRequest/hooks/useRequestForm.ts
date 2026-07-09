import { useMemo, useState } from "react";
import { ISaveDraftData } from "../../../../types/UserTypes";

const initialFormData: ISaveDraftData = {
  title: "",
  businessUnitId: 0,
  comment: "",
};

const useRequestForm = () => {
  const [saveDraftData, setSaveDraftData] =
    useState<ISaveDraftData>(initialFormData);

  const handleDataChanged = (
    key: keyof ISaveDraftData,
    value: string | number,
  ) => {
    setSaveDraftData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetForm = () => {
    setSaveDraftData(initialFormData);
  };

  const isDisabled = useMemo(() => {
    return !saveDraftData.title.trim() || !saveDraftData.businessUnitId;
  }, [saveDraftData]);

  return {
    saveDraftData,
    setSaveDraftData,
    handleDataChanged,
    resetForm,
    isDisabled,
  };
};

export default useRequestForm;
