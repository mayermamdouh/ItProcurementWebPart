import React from "react";
import { DefaultButton } from "@fluentui/react";
import { DatePicker } from "office-ui-fabric-react";
import { Dropdown, IDropdownOption } from "@fluentui/react";
import styles from "./ApprovalInboxFilters.module.scss";
import styleButton from "../../../SharedComponents/styles/Buttons.module.scss";

interface IProps {
  selectedStatus: string;
  setSelectedStatus: React.Dispatch<React.SetStateAction<string>>;

  fromDate?: Date;
  setFromDate: React.Dispatch<React.SetStateAction<Date | undefined>>;

  toDate?: Date;
  setToDate: React.Dispatch<React.SetStateAction<Date | undefined>>;

  statusOptions: IDropdownOption[];

  handleResetFilters: () => void;
}

const ApprovalInboxFilters = ({
  selectedStatus,
  setSelectedStatus,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  statusOptions,
  handleResetFilters,
}: IProps) => {
  return (
    <div className={styles.filterContainer}>
      <div className={styles.filterRow}>
        <Dropdown
          label="Status"
          styles={{ root: { flex: 1 } }}
          options={statusOptions}
          selectedKey={selectedStatus}
          onChange={(_, option) => setSelectedStatus(option?.key as string)}
        />

        <DatePicker
          label="From Date"
          styles={{ root: { flex: 1 } }}
          value={fromDate}
          onSelectDate={(date) => setFromDate(date ?? undefined)}
        />

        <DatePicker
          label="To Date"
          styles={{ root: { flex: 1 } }}
          value={toDate}
          onSelectDate={(date) => setToDate(date ?? undefined)}
        />

        <DefaultButton
          text="Reset Filters"
          className={styleButton.button}
          style={{
            flex: 1,
            marginTop: 28,
          }}
          onClick={handleResetFilters}
        />
      </div>
    </div>
  );
};

export default ApprovalInboxFilters;
