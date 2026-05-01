import { useMediaContext } from "contexts/Media_Context";
import Input from "shared/ui/Text/Input/Input";

import "./style.css";

function MmSearchBar() {
  const { audioBuffers, setOpenFolders, setFilteredSearch } = useMediaContext();

  function filterName(name: string) {
    setOpenFolders({});
    setFilteredSearch(name);
    if (!name || !name.trim()) return;
    const lowerName = name.toLowerCase();
    const matchingPaths = Object.keys(audioBuffers).filter((key) => key.toLowerCase().includes(lowerName));
    const foldersToOpen: { [key: string]: boolean } = {};
    for (const path of matchingPaths) {
      const parts = path.split("/");
      let current = "";
      for (let i = 0; i < parts.length - 1; i++) {
        current = current ? `${current}/${parts[i]}` : parts[i];
        foldersToOpen[current] = true;
      }
    }
    setOpenFolders(foldersToOpen);
  }
  return (
    <div className="mm-search-bar">
      <Input placeHolder="Search" onInputChange={(v: string) => filterName(v)} />
    </div>
  );
}

export default MmSearchBar;
