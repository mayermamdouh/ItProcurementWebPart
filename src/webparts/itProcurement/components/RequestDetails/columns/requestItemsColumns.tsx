import { IColumn } from "@fluentui/react";
import styles from "../../ItProcurement.module.scss";

export const getRequestItemsColumns = (): IColumn[] => [
  {
    key: "Id",
    name: "ID",
    fieldName: "Id",
    minWidth: 60,
    headerClassName: styles.amountHeader,
    isCollapsible: true,
  },
  {
    key: "Title",
    name: "Title",
    fieldName: "Title",
    minWidth: 150,
    headerClassName: styles.amountHeader,
  },
  {
    key: "Item",
    name: "Item",
    fieldName: "Item",
    minWidth: 150,
    headerClassName: styles.amountHeader,
  },
  {
    key: "Quantity",
    name: "Quantity",
    fieldName: "Quantity",
    minWidth: 100,
    headerClassName: styles.amountHeader,
  },
  {
    key: "UnitPrice",
    name: "Unit Price",
    fieldName: "UnitPrice",
    minWidth: 100,
    headerClassName: styles.amountHeader,
  },
  {
    key: "LineTotal",
    name: "Line Total",
    fieldName: "LineTotal",
    minWidth: 120,
    headerClassName: styles.amountHeader,
  },
];
