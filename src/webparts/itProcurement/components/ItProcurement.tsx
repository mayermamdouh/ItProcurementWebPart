import * as React from "react";
import styles from "./ItProcurement.module.scss";
import type { IItProcurementProps } from "./IItProcurementProps";
import MainPage from "../pages/MainPage";
import { AppProvider } from "./contexts/AppContext";
import { LookupProvider } from "./contexts/LookupContext";
import { ErrorProvider } from "./contexts/ErrorContext";
import GlobalErrorDialog from "./SharedComponents/components/ErrorDialog/ErrorDialog";

const ItProcurement = (props: IItProcurementProps) => {
  return (
    <div className={styles.itProcurement}>
      <h1 className={styles.pageTitle}>IT Procurement</h1>
      <ErrorProvider>
        <GlobalErrorDialog />
        <AppProvider
          sp={props.sp}
          context={props.context}
          requestPageUrl={props.requestPageUrl}
          userDisplayEmail={props.userDisplayEmail}
        >
          <LookupProvider>
            <MainPage />
          </LookupProvider>
        </AppProvider>
      </ErrorProvider>
    </div>
  );
};
export default ItProcurement;
