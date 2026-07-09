import React, { useMemo } from "react";
import { DetailsList, IColumn, SelectionMode } from "@fluentui/react";
import { IItem, ISelectedItemsTableProps } from "../../../../types/UserTypes";
import styles from "../../UserComponents.module.scss";
import globalStyles from "../../../SharedComponents/ItProcurement.module.scss";
import { TooltipHost } from "office-ui-fabric-react/lib/components/Tooltip/TooltipHost";


const SelectedItemsTable = ({
  items,
  onRemove,
  onQuantityChange,
}: ISelectedItemsTableProps) => {
  const columns: IColumn[] = useMemo(
    () => [
      {
        key: "Title",
        name: "Title",
        fieldName: "Title",
        minWidth: 200,
        headerClassName: globalStyles.amountHeader,
      },
      {
        key: "Description",
        name: "Description",
        fieldName: "Description",
        minWidth: 250,
        headerClassName: globalStyles.amountHeader,
        onRender: (item) => (
          <TooltipHost content={item.Description}>
            <div
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "250px",
              }}
            >
              {item.Description}
            </div>
          </TooltipHost>
        ),
      },
      {
        key: "ItemCode",
        name: "Item Code",
        fieldName: "ItemCode",
        minWidth: 150,
        headerClassName: globalStyles.amountHeader,
      },
      {
        key: "UnitPrice",
        name: "Unit Price",
        fieldName: "UnitPrice",
        minWidth: 120,
        headerClassName: globalStyles.amountHeader,
      },
      {
        key: "Quantity",
        name: "Quantity",
        minWidth: 150,
        headerClassName: globalStyles.amountHeader,
        onRender: (item) => (
          <div className={styles.quantityContainer}>
            <button
              className={styles.quantityButton}
              onClick={() => onQuantityChange(item.Id, item.Quantity - 1)}
              disabled={item.Quantity <= 1}
            >
              -
            </button>

            <span className={styles.quantityValue}>{item.Quantity}</span>

            <button
              className={styles.quantityButton}
              onClick={() => onQuantityChange(item.Id, item.Quantity + 1)}
            >
              +
            </button>
          </div>
        ),
      },
      {
        key: "LineTotal",
        name: "Line Total",
        minWidth: 120,
        onRender: (item) => item.LineTotal,
        headerClassName: globalStyles.amountHeader,
      },
      {
        key: "Actions",
        name: "",
        minWidth: 50,
        headerClassName: globalStyles.amountHeader,
        onRender: (item) => (
          <span
            style={{
              cursor: "pointer",
              color: "red",
              fontWeight: "bold",
              fontSize: "18px",
            }}
            onClick={() => onRemove(item.Id)}
          >
            ✕
          </span>
        ),
      },
    ],
    [onRemove, onQuantityChange],
  );

  return (
    <DetailsList
      items={items}
      columns={columns}
      selectionMode={SelectionMode.none}
    />
  );
};

export default SelectedItemsTable;
