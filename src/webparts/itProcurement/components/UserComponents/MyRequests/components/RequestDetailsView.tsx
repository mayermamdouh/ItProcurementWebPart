import * as React from "react";
import { DefaultButton } from "@fluentui/react";

import RequestDetails from "../../../RequestDetails/RequestDetails";
import { IRequestDetailsViewProps } from "../../../../types/UserTypes";

import buttonStyle from "../../../SharedComponents/styles/Buttons.module.scss";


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
        className={buttonStyle.button}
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
