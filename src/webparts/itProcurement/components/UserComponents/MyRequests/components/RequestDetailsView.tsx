import * as React from "react";
import { DefaultButton } from "@fluentui/react";

import RequestDetails from "../../../RequestDetails/RequestDetails";
import { IRequestDetailsViewProps, IUserRequest } from "../../../../types/UserTypes";

import styles from "../../../ItProcurement.module.scss";


const RequestDetailsView = ({
  requestDetails,
  openRequestDetails,
  setOpenRequestDetails,
}: IRequestDetailsViewProps) => {
  return (
    <>
      <RequestDetails
        openRequestDetails={openRequestDetails}
        setOpenRequestDetails={setOpenRequestDetails}
        requestDetails={requestDetails}
      />

      <DefaultButton
        text="Back"
        className={styles.button}
        style={{
          width: "40%",
          margin: "15px auto 0",
          display: "block",
        }}
        onClick={() => setOpenRequestDetails(false)}
      />
    </>
  );
};

export default React.memo(RequestDetailsView);
