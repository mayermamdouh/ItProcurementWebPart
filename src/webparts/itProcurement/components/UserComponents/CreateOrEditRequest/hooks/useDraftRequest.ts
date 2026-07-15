import { useEffect, useState } from "react";
import {
  IRequestItem,
  ISelectedItem,
  IUseDraftRequestProps,
} from "../../../../types/UserTypes";

import { useAppContext } from "../../../contexts/AppContext";
import { getUserRquestItems } from "../../../../services/requestQueries";
import { getSingleItem } from "../../../../services/lookupServices";
import { useLookupContext } from "../../../contexts/LookupContext";
import { useError } from "../../../contexts/ErrorContext";

const useDraftRequest = ({
  choosenItem,
  setSaveDraftData,
  setSelectedItems,
}: IUseDraftRequestProps) => {
  const { sp } = useAppContext();
  const { setError } = useError();
  const { procurementStatusesByCode } = useLookupContext();
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [draftedItems, setDraftedItems] = useState<IRequestItem[]>([]);

  useEffect(() => {
    const loadDraft = async () => {
      if (
        !choosenItem ||
        choosenItem.Status !== procurementStatusesByCode.DRAFT.Id
      )
        return;

      try {
        setLoadingEdit(true);

        setSaveDraftData({
          title: choosenItem.Title,
          businessUnitId: choosenItem.BusinessUnit,
          comment: choosenItem.Comment,
        });

        const requestItems = await getUserRquestItems(sp, choosenItem.Id);

        setDraftedItems(requestItems ?? []);

        const fullItems = await Promise.all(
          (requestItems ?? []).map(async (requestItem) => {
            const item = await getSingleItem(sp, requestItem.ItemId);

            return {
              ...item,
              Quantity: requestItem.Quantity,
              LineTotal: requestItem.LineTotal,
            };
          }),
        );

        setSelectedItems(fullItems as ISelectedItem[]);
      } catch (error) {
        console.error(error);
        setError("Failed to load draft request. Please try again.");
      } finally {
        setLoadingEdit(false);
      }
    };

    loadDraft();
  }, [choosenItem]);

  return {
    loadingEdit,
    draftedItems,
  };
};

export default useDraftRequest;
