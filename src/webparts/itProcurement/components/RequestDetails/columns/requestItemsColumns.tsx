import { IColumn } from "@fluentui/react";
import styles from "../../ItProcurement.module.scss";

export const getRequestItemsColumns = (): IColumn[] => [
  {
    key: "Title",
    name: "Title",
    fieldName: "Title",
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
