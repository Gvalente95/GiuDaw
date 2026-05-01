import { useMediaContext } from "contexts/Media_Context";
import { useEffect } from "react";

function useMediaManagerHooks() {
  const { setSelectedFilePath, selectedFileIndex, files, selectedFilePath, setOpenFolders } = useMediaContext();
  useEffect(() => {
    setSelectedFilePath(files[selectedFileIndex]);
  }, [selectedFileIndex, files, setSelectedFilePath]);

  useEffect(() => {
    const filePath = selectedFilePath;
    if (!filePath) return;
    const parts = filePath.split("/");
    let folders: Record<string, boolean> = {};
    let current = "";
    for (let i = 0; i < parts.length - 1; i++) {
      current = current ? `${current}/${parts[i]}` : parts[i];
      folders[current] = true;
    }
    setOpenFolders(folders);
    // eslint-disable-next-line
  }, [selectedFileIndex, setOpenFolders]);
}
export default useMediaManagerHooks;
