import React from "react";
import styles from "../ItProcurement.module.scss";
import { Icon } from "@fluentui/react/lib/Icon";

interface IRequestInfoDisplayProps {
  request: any;
  approvalHistory: any[];
  getStatusProperties: () => React.ReactNode;
}

const RequestInfoDisplay = ({
  request,
  approvalHistory,
  getStatusProperties,
}: IRequestInfoDisplayProps) => {
  return (
    <>
      <div className={styles.ItemDetailsDiv}>Request Details</div>

      <div className={styles.requestInfoGrid}>
        <div className={styles.infoCard}>
          <Icon iconName="TextDocument" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Title</span>
            <span className={styles.value}>{request?.Title || "-"}</span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="TaskLogo" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Status</span>
            {getStatusProperties()}
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="People" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Business Unit</span>
            <span className={styles.value}>{request?.BusinessUnit || "-"}</span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Contact" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Current Approver</span>
            <span className={styles.value}>
              {request?.CurrentApprover || "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="NumberedList" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Current Step</span>
            <span className={styles.value}>
              {request?.CurrentStep || 0}
              {approvalHistory?.length > 0 && ` / ${approvalHistory.length}`}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Calendar" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Submitted Date</span>
            <span className={styles.value}>
              {request?.SubmittedDate
                ? new Date(request.SubmittedDate).toLocaleDateString()
                : "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="DateTime2" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Request Date</span>
            <span className={styles.value}>
              {request?.RequestDate
                ? new Date(request.RequestDate).toLocaleDateString()
                : "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Money" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={styles.label}>Total Amount</span>
            <span className={styles.amount}>
              {request?.TotalAmount
                ? `${Number(request.TotalAmount).toLocaleString()} EGP`
                : "0 EGP"}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default RequestInfoDisplay;
