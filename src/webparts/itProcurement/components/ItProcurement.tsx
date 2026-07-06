import * as React from "react";
import styles from "./ItProcurement.module.scss";
import type { IItProcurementProps } from "./IItProcurementProps";
import MainPage from "../pages/MainPage";

const ItProcurement = (props: IItProcurementProps) => {
  // console.log("Current Web URL: ", props.context.pageContext.web.absoluteUrl);
  // console.log(
  //   "Current Web page: ",
  //   props.context.pageContext.site.serverRequestPath,
  // );
  // console.log("Current window page: ", window.location.href);
  return (
    <div className={styles.itProcurement}>
      <h1 className={styles.pageTitle}>IT Procurement</h1>

      <MainPage
        sp={props.sp}
        userDisplayEmail={props.userDisplayEmail}
        requestPageUrl={props.requestPageUrl}
        context={props.context}
      />
    </div>
  );
};
export default ItProcurement;
