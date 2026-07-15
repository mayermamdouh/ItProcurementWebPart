import React, { useState, useEffect } from "react";
import styles from "./MainPage.module.scss";
import styleButton from "../components/SharedComponents/styles/Buttons.module.scss";
import MyRequests from "../components/UserComponents/MyRequests/MyRequests";
import { IUserRequest } from "../types/UserTypes";
import CreateOrEditRequest from "../components/UserComponents/CreateOrEditRequest/CreateOrEditRequest";
import { PrimaryButton } from "office-ui-fabric-react";
import ApprovalInbox from "../components/ApprovalInbox/ApprovalInbox";
import { DefaultButton } from "@fluentui/react";
import { useError } from "../components/contexts/ErrorContext";

const MainPage = () => {
  const params = new URLSearchParams(window.location.search);
  const requestIdParam = params.get("requestId");
  const requestIdViewParam = params.get("requestIdView");

  const [requestIdFromEmail, setRequestIdFromEmail] = useState<number | null>(
    Number(requestIdParam),
  );
  const [requestIdViewFromEmail, setRequestIdViewFromEmail] = useState<
    number | null
  >(Number(requestIdViewParam));

  const [activeView, setActiveView] = useState<string>("MyRequests");
  const [choosenItem, setChoosenItem] = useState<IUserRequest | null>(null);
  const [refreshRequests, setRefreshRequests] = useState(false);

  const handleChangeActiveButton = (e: any) => {
    setActiveView(e.currentTarget.name);
  };

  useEffect(() => {
    if (requestIdFromEmail) {
      setActiveView("ApprovelInbox");
    } else if (requestIdViewFromEmail) {
      setActiveView("MyRequests");
    }
  }, [requestIdFromEmail]);

  return (
    <div className={styles.userPage}>
      <div className={styles.buttonsDiv}>
        {activeView !== "CreateRequest" && (
          <PrimaryButton
            className={`${styleButton.button} ${
              activeView === "CreateRequest" ? styleButton.activeButton : ""
            }`}
            style={{
              marginLeft: "auto",
              backgroundColor: "#0f766e",
            }}
            name="CreateRequest"
            text="Create Request"
            allowDisabledFocus
            onClick={handleChangeActiveButton}
          />
        )}
        {activeView !== "CreateRequest" && (
          <div className={styles.myRequestsDiv}>
            <DefaultButton
              className={`${styleButton.button} ${
                activeView === "MyRequests" ? styleButton.activeButton : ""
              }`}
              style={{
                marginLeft: "auto",
                flex: 1,
              }}
              name="MyRequests"
              text="My Requests"
              allowDisabledFocus
              onClick={handleChangeActiveButton}
            />
            <DefaultButton
              className={`${styleButton.button} ${
                activeView === "ApprovelInbox" ? styleButton.activeButton : ""
              }`}
              style={{
                marginLeft: "auto",
                flex: 1,
              }}
              name="ApprovelInbox"
              text="Assigned to Me"
              allowDisabledFocus
              onClick={handleChangeActiveButton}
            />
          </div>
        )}
      </div>

      {activeView === "MyRequests" ? (
        <MyRequests
          refreshRequests={refreshRequests}
          setRefreshRequests={setRefreshRequests}
          setChoosenItem={setChoosenItem}
          choosenItem={choosenItem}
          setActiveView={setActiveView}
          getRequestIdSendEmail={requestIdViewFromEmail}
          clearRequestId={() => setRequestIdViewFromEmail(null)}
        />
      ) : activeView === "CreateRequest" ? (
        <CreateOrEditRequest
          setRefreshRequests={setRefreshRequests}
          choosenItem={choosenItem}
          setChoosenItem={setChoosenItem}
          activeView={activeView}
          setActiveView={setActiveView}
        />
      ) : (
        <ApprovalInbox
          getRequestUserIdSendEmail={requestIdFromEmail}
          clearRequestId={() => setRequestIdFromEmail(null)}
        />
      )}
    </div>
  );
};

export default MainPage;
