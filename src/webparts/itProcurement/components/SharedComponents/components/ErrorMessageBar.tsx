import * as React from "react";
import { MessageBar, MessageBarType } from "@fluentui/react";
import { useError } from "../../contexts/ErrorContext";

const GlobalErrorBar = () => {
  const { error, clearError } = useError();
  if (!error) return null;

  return (
    <MessageBar
      messageBarType={MessageBarType.error}
      isMultiline={false}
      onDismiss={clearError}
      dismissButtonAriaLabel="Close"
    >
      {error}
    </MessageBar>
  );
};

export default GlobalErrorBar;
