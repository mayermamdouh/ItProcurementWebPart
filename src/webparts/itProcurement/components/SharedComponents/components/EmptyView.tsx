import * as React from "react";
import styles from "../../ItProcurement.module.scss";

interface IEmptyViewProps {
  message: string;
}

const EmptyView = ({ message }: IEmptyViewProps) => {
  return <p className={styles.emptyMessage}>{message}</p>;
};

export default React.memo(EmptyView);
