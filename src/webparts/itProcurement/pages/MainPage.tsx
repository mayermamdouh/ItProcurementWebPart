import React, { useState, useEffect } from "react";
import styles from "../components/ItProcurement.module.scss";

import MyRequests from "../components/UserComponents/MyRequests";
import { IUserPage, IUserRequest } from "../types/UserTypes";
import CreateOrEditRequest from "../components/UserComponents/CreateOrEditRequest";
import { PrimaryButton } from "office-ui-fabric-react";
import ApprovalInbox from "../components/ManagerComponents/ApprovalInbox";
import { DefaultButton } from "@fluentui/react";

const MainPage = ({
  sp,
  userDisplayEmail,
  context,
  requestPageUrl,
}: IUserPage) => {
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
  const [editView, setEditView] = useState<boolean>(false);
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
            className={`${styles.button} ${
              activeView === "CreateRequest" ? styles.activeButton : ""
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
              className={`${styles.button} ${
                activeView === "MyRequests" ? styles.activeButton : ""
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
              className={`${styles.button} ${
                activeView === "ApprovelInbox" ? styles.activeButton : ""
              }`}
              style={{
                marginLeft: "auto",
                flex: 1,
              }}
              name="ApprovelInbox"
              text="Approvel Inbox"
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
          setEditView={setEditView}
          sp={sp}
          userEmail={userDisplayEmail}
          context={context}
          setActiveView={setActiveView}
          getRequestIdSendEmail={requestIdViewFromEmail}
          clearRequestId={() => setRequestIdViewFromEmail(null)}
        />
      ) : activeView === "CreateRequest" ? (
        <CreateOrEditRequest
          setRefreshRequests={setRefreshRequests}
          choosenItem={choosenItem}
          editView={editView}
          sp={sp}
          context={context}
          activeView={activeView}
          setActiveView={setActiveView}
          requestPageUrl={requestPageUrl}
        />
      ) : (
        <ApprovalInbox
          sp={sp}
          email={userDisplayEmail}
          requestPageUrl={requestPageUrl}
          context={context}
          getRequestUserIdSendEmail={requestIdFromEmail}
          clearRequestId={() => setRequestIdFromEmail(null)}
        />
      )}
    </div>
  );
};

export default MainPage;
