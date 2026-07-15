import React, { createContext, useContext, useState } from "react";

interface IErrorContext {
  error: string | null;
  setError: (value: string) => void;
  clearError: () => void;
}

const ErrorContext = createContext<IErrorContext | undefined>(undefined);

export const ErrorProvider = ({ children }: { children: React.ReactNode }) => {
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);
  return (
    <ErrorContext.Provider
      value={{
        error,
        setError,
        clearError,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
};

export const useError = (): IErrorContext => {
  const context = useContext(ErrorContext);

  if (!context) {
    throw new Error("useError must be used within ErrorProvider");
  }

  return context;
};
