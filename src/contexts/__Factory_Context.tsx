import { createContext, useContext, ReactNode, useState, useRef } from "react";
import { setIfDefined } from "utils/edit/set";

export interface FooContext_Type {
  // T-FUNC
  // T-CONST
  // T-STATE
  // T-REF
}

export interface FooContext_SavedValues_Type {
  // FT-STATE
  // FT-REF
}

const fooContext_FactoryValues = {
  // F-STATE
  // F-REF
};

const FooContext_Object = createContext<FooContext_SavedValues_Type | undefined>(undefined);

export function useFooContext(): FooContext_SavedValues_Type {
  const ctx = useContext(FooContext_Object);
  if (!ctx) throw new Error("useFooContext must be used within FOO_PROVIDER");
  return ctx;
}

export function FOO_PROVIDER({ children }: { children: ReactNode }) {
  function fooContext_Load(context: FooContext_SavedValues_Type, reloadPlayPos: boolean = true) {
    // RELOAD
  }
  function fooContext_Reset() {
    fooContext_Load(fooContext_FactoryValues);
  }

  function fooContext_Reset_GetSavedValues(): FooContext_SavedValues_Type {
    return {
      // SAVE
    };
  }

  // D-FUNC
  // D-CONST
  // D-STATE
  // D-REF

  const value: FooContext_SavedValues_Type = {
    // V-FUNC
    // V-CONST
    // V-STATE
    // V-REF
  };

  return <FooContext_Object.Provider value={value}>{children}</FooContext_Object.Provider>;
}
