import React, { useState } from "react";
import {
  TextField,
  Dropdown,
  IDropdownOption,
  DefaultButton,
} from "@fluentui/react";
import { ICreateRequests } from "../../../types/UserTypes";
import styles from "./CreateOrEditRequest.module.scss";
import {
  saveDraftHandler,
  submitRequestHandler,
} from "./utils/requestHandlers";
import buttonStyle from "../../SharedComponents/styles/Buttons.module.scss";

import ItemSearch from "./components/ItemSearch/ItemSearch";
import SelectedItemsTable from "./components/SelectedItemsTable/SelectedItemsTable";
import ApproversTable from "../ApproversTable/ApproversTable";
import { ITextFieldStyles } from "office-ui-fabric-react/lib/components/TextField/TextField.types";
import LoadingView from "../../SharedComponents/components/LoadingView";
import useCreateRequestData from "./hooks/useCreateRequestData";
import useDraftRequest from "./hooks/useDraftRequest";
import useRequestForm from "./hooks/useRequestForm";
import useSelectedItems from "./hooks/useSelectedItems";
import { useAppContext } from "../../contexts/AppContext";
import { useLookupContext } from "../../contexts/LookupContext";
import { useError } from "../../contexts/ErrorContext";

const CreateOrEditRequest = ({
  setActiveView,
  choosenItem,
  setRefreshRequests,
  setChoosenItem,
}: ICreateRequests) => {
  const { sp, context, requestPageUrl } = useAppContext();
  const {
    procurementStatusesByCode,
    approvalStatusesByCode,
    businessUnitsMap,
  } = useLookupContext();

  const {
    selectedItems,
    setSelectedItems,
    searchText,
    setSearchText,
    totalAmount,
    filteredItems,
    handleSelectItem,
    handleRemoveItem,
    handleQuantityChange,
    resetSelectedItems,
  } = useSelectedItems();

  const {
    saveDraftData,
    setSaveDraftData,
    handleDataChanged,
    resetForm,
    isDisabled,
  } = useRequestForm();

  const { loading, items, businessUnit, user } = useCreateRequestData();
  const { setError } = useError();
  const { loadingEdit, draftedItems } = useDraftRequest({
    choosenItem,
    setSaveDraftData,
    setSelectedItems,
  });
  const [loadingAction, setLoadingAction] = useState(false);

  const businessUnitOptions: IDropdownOption[] = Object.keys(
    businessUnitsMap,
  ).map((key) => {
    const bu = businessUnitsMap[Number(key)];

    return {
      key: bu.Id,
      text: bu.Title,
    };
  });

  const handleSaveAsDraft = async () => {
    setLoadingAction(true);

    try {
      if (!user) {
        return;
      }

      await saveDraftHandler({
        sp,
        choosenItem,
        draftedItems,
        selectedItems,
        saveDraftData,
        totalAmount,
        procurementStatusesByCode,

        user,
        setRefreshRequests,
        setActiveView,
        resetForm,
        resetSelectedItems,
      });
    } catch (error) {
      console.error(error);
      setError("Failed to save draft. Please try again.");
    } finally {
      setLoadingAction(false);
    }
  };
  const handleSubmitRequest = async () => {
    setLoadingAction(true);

    try {
      if (!user) {
        return;
      }

      await submitRequestHandler({
        sp,
        context,
        requestPageUrl,
        choosenItem,
        draftedItems,
        selectedItems,
        saveDraftData,
        totalAmount,
        procurementStatusesByCode,
        approvalStatusesByCode,
        businessUnitsMap,
        businessUnit,
        user,
        setRefreshRequests,
        setActiveView,
        resetForm,
        resetSelectedItems,
      });
    } catch (error) {
      console.error(error);
      setError("Failed to submit the request. Please try again.");
    } finally {
      setLoadingAction(false);
    }
  };

  const isFormValid = !isDisabled && selectedItems.length > 0;

  const selectedBusinessUnit = businessUnitsMap[saveDraftData.businessUnitId];

  const textFieldStyles: Partial<ITextFieldStyles> = {
    fieldGroup: {
      borderRadius: 8,
    },
  };

  const handleBackButton = () => {
    setActiveView("MyRequests");
    resetForm();
    resetSelectedItems();
    setChoosenItem(null);
  };

  return (
    <>
      {loading || loadingEdit || loadingAction ? (
        <LoadingView />
      ) : (
        <div className={styles.createRequest}>
          <h2>Create Procurement Request</h2>

          <TextField
            styles={textFieldStyles}
            label="Request Title"
            value={saveDraftData.title}
            onChange={(_, value) => handleDataChanged("title", value || "")}
            required
          />

          <Dropdown
            label="Business Unit"
            placeholder="Select Business Unit"
            options={businessUnitOptions}
            selectedKey={saveDraftData.businessUnitId}
            onChange={(_, option) =>
              handleDataChanged("businessUnitId", Number(option?.key))
            }
            required
          />

          <TextField
            styles={textFieldStyles}
            label="Comment"
            multiline
            rows={4}
            value={saveDraftData.comment || ""}
            onChange={(_, value) => handleDataChanged("comment", value || "")}
          />

          <ItemSearch
            searchText={searchText}
            filteredItems={filteredItems(items)}
            onSearchChange={setSearchText}
            onSelectItem={handleSelectItem}
          />

          {selectedItems.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <SelectedItemsTable
                items={selectedItems}
                onRemove={handleRemoveItem}
                onQuantityChange={handleQuantityChange}
              />
            </div>
          )}

          <TextField
            styles={textFieldStyles}
            label="Total Amount"
            value={`${totalAmount} EGP`}
            disabled
            readOnly
          />
          <ApproversTable
            selectedBusinessUnit={selectedBusinessUnit}
            businessUnit={businessUnit}
            totalAmount={totalAmount}
          />
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <DefaultButton
              className={buttonStyle.button}
              style={{
                flex: 1,
              }}
              name="Back"
              text="Back"
              allowDisabledFocus
              onClick={handleBackButton}
            />
            <DefaultButton
              style={{
                flex: 1,
              }}
              disabled={!isFormValid}
              className={`${buttonStyle.button} ${isFormValid ? buttonStyle.activeButton : buttonStyle.disabledButton}`}
              text="Save as Draft"
              onClick={handleSaveAsDraft}
            />
            <DefaultButton
              style={{
                flex: 1,
              }}
              disabled={!isFormValid}
              className={`${buttonStyle.button} ${isFormValid ? buttonStyle.activeButton : buttonStyle.disabledButton}`}
              text="Submit Request"
              onClick={handleSubmitRequest}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CreateOrEditRequest;
