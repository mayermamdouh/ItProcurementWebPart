import * as React from "react";
import { Spinner, SpinnerSize } from "@fluentui/react";
import { ISpinnerStyles } from "office-ui-fabric-react/lib/components/Spinner/Spinner.types";

const spinnerStyles: Partial<ISpinnerStyles> = {
  circle: {
    borderTopColor: "#0f766e",
  },
};

const LoadingView = () => {
  return (
    <div
      style={{
        marginTop: 20,
      }}
    >
      <Spinner size={SpinnerSize.large} styles={spinnerStyles} />
    </div>
  );
};

export default React.memo(LoadingView);
