import { createContext, useContext, ReactNode } from "react";

export interface ApiContextType {
  // T-FUNC
  apiListFiles: string;
  apiGetUserAudioLibrary: string;
  apiGetProjects: string;
  pathToUserLibrary: string;
  pathToProjects: string;
  apiRename: string;
  // T-CONST

  // T-STATE

  // T-REF
}
const ApiContextObject = createContext<ApiContextType | undefined>(undefined);

export function useApiContext(): ApiContextType {
  const ctx = useContext(ApiContextObject);
  if (!ctx) throw new Error("useApiContext must be used within API_PROVIDER");
  return ctx;
}

export function API_PROVIDER({ children }: { children: ReactNode }) {
  // Variables
  const apiListFiles = "http://localhost:3001/api/list-files?path=";
  const apiGetProjects = "http://localhost:3001/projects/";
  const apiRename = "http://localhost:3001/rename/";

  const apiGetUserAudioLibrary = "http://localhost:3001/userAudioLibrary/";
  const pathToProjects = "./storage/user/projects";
  const pathToUserLibrary = "./storage/user/audio-library";

  const value: ApiContextType = {
    // V-FUNC

    apiListFiles,
    apiGetProjects,
    apiGetUserAudioLibrary,
    pathToUserLibrary,
    pathToProjects,
    apiRename,
    // V-CONST

    // V-STATE

    // V-REF
  };

  return <ApiContextObject.Provider value={value}>{children}</ApiContextObject.Provider>;
}
