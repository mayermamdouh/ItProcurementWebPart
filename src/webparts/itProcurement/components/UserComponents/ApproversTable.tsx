import React from "react";
import {
  IBusinessUnit,
  IBusinessUnitApprovers,
  IUserInfo,
} from "../../types/UserTypes";
import styles from "../ItProcurement.module.scss";

interface IApproverRow {
  step: number;
  role: string;
  approver?: IUserInfo;
}

interface IApproversTableProps {
  selectedBusinessUnit?: IBusinessUnit;
  businessUnit: IBusinessUnitApprovers;
  totalAmount: number;
}

const ApproversTable = ({
  selectedBusinessUnit,
  businessUnit,
  totalAmount,
}: IApproversTableProps) => {
  const approvers: IApproverRow[] = [
    {
      step: 1,
      role: "Direct Manager",
      approver: businessUnit.DirectManager,
    },
    {
      step: 2,
      role: "Second Direct Manager",
      approver: businessUnit.SecondManager,
    },
    {
      step: 3,
      role: "BU Manager",
      approver: selectedBusinessUnit?.BUManager,
    },
    {
      step: 4,
      role: "Procurement Manager",
      approver: selectedBusinessUnit?.ProcurementManager,
    },
    {
      step: 5,
      role: "BU Finance",
      approver: selectedBusinessUnit?.BUFinance,
    },
    ...(totalAmount > 5000
      ? [
          {
            step: 6,
            role: "Finance Manager",
            approver: selectedBusinessUnit?.FinanceManager,
          },
        ]
      : []),
  ];

  return (
    <div className={styles.tableContainer}>
      <h3 className={styles.title}>Approval Workflow</h3>

      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.headerCell}>Step</th>
            <th className={styles.headerCell}>Role</th>
            <th className={`${styles.headerCell} ${styles.approverColumn}`}>
              Approver
            </th>
          </tr>
        </thead>

        <tbody>
          {approvers.map((item) => (
            <tr key={item.step} className={styles.row}>
              <td className={styles.cell}>{item.step}</td>

              <td className={styles.cell}>{item.role}</td>

              <td className={styles.cell}>
                {item.approver?.Title ? (
                  item.approver.Title
                ) : (
                  <span
                    style={{
                      color: "#6b7280",
                      fontStyle: "italic",
                    }}
                  >
                    Pending Business Unit Selection
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ApproversTable;
