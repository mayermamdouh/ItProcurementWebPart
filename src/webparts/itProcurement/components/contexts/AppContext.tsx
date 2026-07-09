import React, { createContext, useContext } from "react";
import { SPFI } from "@pnp/sp";
import { WebPartContext } from "@microsoft/sp-webpart-base";

interface IAppContext {
  sp: SPFI;
  context: WebPartContext;
  requestPageUrl: string;
  userDisplayEmail: string;
}

const AppContext = createContext<IAppContext | undefined>(undefined);

interface AppProviderProps extends IAppContext {
  children: React.ReactNode;
}

export const AppProvider = ({ children, ...value }: AppProviderProps) => {
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): IAppContext => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used inside AppProvider");
  }

  return context;
};
