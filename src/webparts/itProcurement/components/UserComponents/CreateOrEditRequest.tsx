import React, { useEffect, useMemo, useState } from "react";
import {
  TextField,
  Dropdown,
  IDropdownOption,
  PrimaryButton,
  DefaultButton,
} from "@fluentui/react";
import {
  IBusinessUnit,
  ICreateRequests,
  IItem,
  ISaveDraftData,
  IProcurementRequestsStatus,
  IUserInfo,
  IBusinessUnitApprovers,
  IRequestItem,
  ISelectedItem,
} from "../../types/UserTypes";
import styles from "../ItProcurement.module.scss";

import {
  getAllItems,
  getApprovelHistoryStatus,
  getBusinessUnitData,
  getCurrentUserAndManagers,
  getProcurementRequestsStatus,
  getSingleItem,
  getUserRquestItems,
  saveAsDraft,
  submitDraft,
  submitRequest,
  updateDraft,
  // submitRequest,
} from "../../services/UserRequests";
import ItemSearch from "../SharedComponents/ItemSearch";
import SelectedItemsTable from "../SharedComponents/SelectedItemsTable";
import { Spinner, SpinnerSize } from "@fluentui/react/lib/Spinner";
import ApproversTable from "./ApproversTable";
import { ITextFieldStyles } from "office-ui-fabric-react/lib/components/TextField/TextField.types";
import { spinnerStyles } from "./MyRequests";
const CreateOrEditRequest = ({
  sp,
  context,
  setActiveView,
  choosenItem,
  setRefreshRequests,
  requestPageUrl,
  setChoosenItem,
}: ICreateRequests) => {
  const [selectedItems, setSelectedItems] = useState<ISelectedItem[]>([]);
  const [draftedItems, setDrafted] = useState<IRequestItem[]>([]);
  const [businessUnits, setBusinessUnits] = useState<IBusinessUnit[]>([]);
  const [procurementStatuses, setProcurementStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);
  const [approvalStatuses, setApprovalStatuses] = useState<
    IProcurementRequestsStatus[]
  >([]);

  const totalAmount = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.LineTotal, 0);
  }, [selectedItems]);

  const draftStatus = procurementStatuses.find((s) => s.Title === "Draft");
  const pendingStatus = procurementStatuses.find((s) => s.Title === "Pending");
  const emptyUser: IUserInfo = {
    Id: 0,
    Title: "",
    EMail: "",
  };

  const [businessUnit, setBusinessUnit] = useState<IBusinessUnitApprovers>({
    DirectManager: emptyUser,
    SecondManager: emptyUser,
    BUManager: emptyUser,
    BUFinance: emptyUser,
    FinanceManager: emptyUser,
    ProcurementManager: emptyUser,
  });

  const [saveDraftData, setSaveDraftData] = useState<ISaveDraftData>({
    title: "",
    businessUnitId: 0,
    comment: "",
  });

  const [loadingEdit, setLoadingEdit] = useState(false);

  const getRquestItemsIfEdit = async () => {
    if (!choosenItem) return;

    const requestItems = await getUserRquestItems(sp, choosenItem.Id);

    setDrafted(requestItems ?? []);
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
  };

  useEffect(() => {
    const loadEditData = async () => {
      if (!choosenItem || choosenItem.Status !== "Draft") {
        setLoadingEdit(false);
        return;
      }

      try {
        setLoadingEdit(true);

        setSaveDraftData({
          title: choosenItem.Title,
          businessUnitId: choosenItem.BusinessUnitId,
          comment: choosenItem.Comment,
        });

        await getRquestItemsIfEdit();
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingEdit(false);
      }
    };

    loadEditData();
  }, [choosenItem]);

  const [items, setItems] = useState<IItem[]>([]);
  const [searchText, setSearchText] = useState("");

  const [user, setUser] = useState([]);

  const getAllData = async () => {
    const [
      itemsData,
      businessUnitsData,
      procurementStatuses,
      approvelStatuses,
    ] = await Promise.all([
      getAllItems(sp),
      getBusinessUnitData(sp),
      getProcurementRequestsStatus(sp),
      getApprovelHistoryStatus(sp),
    ]);

    const result = await getCurrentUserAndManagers(context, sp);
    setProcurementStatuses(procurementStatuses ?? []);
    setBusinessUnit((prev) => ({
      ...prev,
      DirectManager: result?.directManager,
      SecondManager: result?.secondManager,
    }));

    setApprovalStatuses(approvelStatuses ?? []);
    setUser(result?.user);
    setItems(itemsData ?? []);
    setBusinessUnits(businessUnitsData ?? []);
  };

  const businessUnitOptions: IDropdownOption[] = businessUnits.map((bu) => ({
    key: bu.Id,
    text: bu.Title,
  }));

  useEffect(() => {
    getAllData();
  }, []);

  const filteredItems = items.filter(
    (item) =>
      item.Title.toLowerCase().includes(searchText.toLowerCase()) ||
      item.Description.toLowerCase().includes(searchText.toLowerCase()),
  );

  const handleSelectItem = (item: IItem) => {
    const alreadyExists = selectedItems.some((x) => x.Id === item.Id);

    if (alreadyExists) {
      setSearchText("");
      return;
    }

    setSelectedItems((prev) => [
      ...prev,
      {
        ...item,
        Quantity: 1,
        LineTotal: item.UnitPrice,
      },
    ]);
    setSearchText("");
  };

  const handleRemoveItem = (itemId: number) => {
    setSelectedItems((prev) => prev.filter((item) => item.Id !== itemId));
  };

  const handleDataChanged = (
    key: keyof ISaveDraftData,
    value: string | number,
  ) => {
    setSaveDraftData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveAsDraft = async () => {
    setLoadingEdit(true);
    try {
      if (choosenItem) {
        await updateDraft(
          sp,
          choosenItem.Id,
          { ...saveDraftData, totalAmount },
          draftedItems,
          selectedItems,
        );
        setRefreshRequests(true);
        setActiveView("MyRequests");
        setSaveDraftData({
          title: "",
          businessUnitId: 0,
          comment: "",
        });
        setSelectedItems([]);
      } else {
        await saveAsDraft(
          sp,
          {
            ...saveDraftData,
            totalAmount,
            statusId: draftStatus?.Id ?? 0,
          },
          selectedItems,
          user,
        );
        setRefreshRequests(true);
        setActiveView("MyRequests");
        setSaveDraftData({
          title: "",
          businessUnitId: 0,
          comment: "",
        });
        setSelectedItems([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEdit(false);
    }
  };

  const getSelectedBusinessUnit = () => {
    return businessUnits.find((bu) => bu.Id === saveDraftData.businessUnitId);
  };

  const mapUser = (user?: IUserInfo): IUserInfo => ({
    Id: user?.Id ?? 0,
    Title: user?.Title ?? "",
    EMail: user?.EMail ?? "",
  });

  const handleSubmitRequest = async () => {
    setLoadingEdit(true);
    try {
      const selectedBU = getSelectedBusinessUnit();
      if (choosenItem) {
        await submitDraft(
          sp,
          choosenItem.Id,
          {
            ...saveDraftData,
            totalAmount,
            statusId: pendingStatus?.Id ?? 0,
            approvalStatuses: approvalStatuses,
          },
          draftedItems,
          selectedItems,
          {
            ...businessUnit,
            BUManager: mapUser(selectedBU?.BUManager),
            BUFinance: mapUser(selectedBU?.BUFinance),
            FinanceManager: mapUser(selectedBU?.FinanceManager),
            ProcurementManager: mapUser(selectedBU?.ProcurementManager),
          },
          context,
          requestPageUrl,
        );
        setRefreshRequests(true);
        setActiveView("MyRequests");
        setSaveDraftData({
          title: "",
          businessUnitId: 0,
          comment: "",
        });
        setSelectedItems([]);
      } else {
        await submitRequest(
          sp,
          {
            ...saveDraftData,
            totalAmount,
            statusId: pendingStatus?.Id ?? 0,
            approvalStatuses: approvalStatuses,
          },
          selectedItems,
          user,
          {
            ...businessUnit,
            BUManager: mapUser(selectedBU?.BUManager),
            BUFinance: mapUser(selectedBU?.BUFinance),
            FinanceManager: mapUser(selectedBU?.FinanceManager),
            ProcurementManager: mapUser(selectedBU?.ProcurementManager),
          },
          context,
          requestPageUrl,
        );
        setRefreshRequests(true);
        setActiveView("MyRequests");
        setSaveDraftData({
          title: "",
          businessUnitId: 0,
          comment: "",
        });
        setSelectedItems([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleQuantityChange = (itemId: number, quantity: number) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.Id === itemId
          ? {
              ...item,
              Quantity: Math.max(1, quantity),
              LineTotal: item.UnitPrice * Math.max(1, quantity),
            }
          : item,
      ),
    );
  };

  const isDisabled =
    !saveDraftData.title.trim() ||
    !saveDraftData.businessUnitId ||
    selectedItems.length === 0;

  const selectedBusinessUnit = businessUnits.find(
    (bu) => bu.Id === saveDraftData.businessUnitId,
  );

  const textFieldStyles: Partial<ITextFieldStyles> = {
    fieldGroup: {
      borderRadius: 8,
    },
  };

  const handleBackButton = () => {
    setActiveView("MyRequests");
    setSaveDraftData({
      title: "",
      businessUnitId: 0,
      comment: "",
    });
    setSelectedItems([]);
    setChoosenItem(null);
  };

  return (
    <>
      {loadingEdit ? (
        <Spinner size={SpinnerSize.large} styles={spinnerStyles} />
      ) : (
        <div className={styles.createRquest}>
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
            filteredItems={filteredItems}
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
              className={styles.button}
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
              disabled={isDisabled}
              className={`${styles.button} ${!isDisabled ? styles.activeButton : styles.disabledButton}`}
              text="Save as Draft"
              onClick={handleSaveAsDraft}
            />
            <DefaultButton
              style={{
                flex: 1,
              }}
              disabled={isDisabled}
              className={`${styles.button} ${!isDisabled ? styles.activeButton : styles.disabledButton}`}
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
