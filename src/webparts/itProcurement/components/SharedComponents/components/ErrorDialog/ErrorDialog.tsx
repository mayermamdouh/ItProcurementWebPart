import * as React from "react";
import {
  Dialog,
  DialogFooter,
  DialogType,
  PrimaryButton,
} from "@fluentui/react";
import { useError } from "../../../contexts/ErrorContext";

const GlobalErrorDialog = () => {
  const { error, clearError } = useError();

  return (
    <Dialog
      hidden={!error}
      dialogContentProps={{
        type: DialogType.normal,
        title: "Error",
        subText: error ?? "",
      }}
      onDismiss={clearError}
    >
      <DialogFooter>
        <PrimaryButton text="OK" onClick={clearError} />
      </DialogFooter>
    </Dialog>
  );
};

export default GlobalErrorDialog;
