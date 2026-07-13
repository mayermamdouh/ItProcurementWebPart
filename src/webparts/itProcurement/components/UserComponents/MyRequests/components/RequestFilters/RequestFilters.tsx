import * as React from "react";
import { DefaultButton, TextField } from "@fluentui/react";
import { Dropdown } from "@fluentui/react";
import { DatePicker } from "office-ui-fabric-react/lib/components/DatePicker/DatePicker";
import styles from "./RequestFilters.module.scss";
import { IRequestFiltersProps } from "../../../../../types/UserTypes";
import buttonStyle from "../../../../SharedComponents/styles/Buttons.module.scss";

const RequestFilters = ({
  searchTitle,
  setSearchTitle,
  selectedStatus,
  setSelectedStatus,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  statusOptions,
  onReset,
}: IRequestFiltersProps) => {
  return (
    <div className={styles.filterContainer}>
      <div className={styles.filterRow}>
        <TextField
          label="Search Title"
          placeholder="Search by request title..."
          value={searchTitle}
          styles={{
            root: {
              flex: 1,
            },
          }}
          onChange={(_, value) => setSearchTitle(value || "")}
        />
      </div>

      <div className={styles.filterRow}>
        <Dropdown
          label="Status"
          styles={{
            root: {
              flex: 1,
            },
          }}
          options={statusOptions}
          selectedKey={selectedStatus}
          onChange={(_, option) => setSelectedStatus(option?.key as string)}
        />

        <DatePicker
          label="From Date"
          value={fromDate}
          styles={{
            root: {
              flex: 1,
            },
          }}
          onSelectDate={(date) => setFromDate(date ?? undefined)}
        />

        <DatePicker
          label="To Date"
          value={toDate}
          styles={{
            root: {
              flex: 1,
            },
          }}
          onSelectDate={(date) => setToDate(date ?? undefined)}
        />

        <DefaultButton
          text="Reset Filters"
          className={buttonStyle.button}
          style={{
            flex: 1,
            marginTop: 28,
          }}
          onClick={onReset}
        />
      </div>
    </div>
  );
};

export default React.memo(RequestFilters);
