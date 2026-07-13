import React from "react";
import styles from "./RequestInfoDisplay.module.scss";
import globalStyles from "../../SharedComponents/ItProcurement.module.scss";
import { Icon } from "@fluentui/react/lib/Icon";
import { IRequestInfoDisplayProps } from "../../../types/UserTypes";

const RequestInfoDisplay = ({
  request,
  approvalHistory,
  getStatusProperties,
}: IRequestInfoDisplayProps) => {
  return (
    <>
      <div className={globalStyles.ItemDetailsDiv}>Request Details</div>

      <div className={styles.requestInfoGrid}>
        <div className={styles.infoCard}>
          <Icon iconName="TextDocument" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Title</span>
            <span className={globalStyles.value}>{request?.Title || "-"}</span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="TaskLogo" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Status</span>
            {getStatusProperties()}
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="People" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Business Unit</span>
            <span className={globalStyles.value}>
              {request?.BusinessUnit || "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Contact" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Current Approver</span>
            <span className={globalStyles.value}>
              {request?.CurrentApprover || "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="NumberedList" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Current Step</span>
            <span className={globalStyles.value}>
              {request?.CurrentStep || 0}
              {approvalHistory?.length > 0 && ` / ${approvalHistory.length}`}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Calendar" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Submitted Date</span>
            <span className={globalStyles.value}>
              {request?.SubmittedDate
                ? new Date(request.SubmittedDate).toLocaleDateString()
                : "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="DateTime2" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Request Date</span>
            <span className={globalStyles.value}>
              {request?.RequestDate
                ? new Date(request.RequestDate).toLocaleDateString()
                : "-"}
            </span>
          </div>
        </div>

        <div className={styles.infoCard}>
          <Icon iconName="Money" className={styles.cardIcon} />
          <div className={styles.cardContent}>
            <span className={globalStyles.label}>Total Amount</span>
            <span className={globalStyles.amount}>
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
