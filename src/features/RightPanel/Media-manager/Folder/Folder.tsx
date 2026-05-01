import { useMediaContext } from "contexts/Media_Context";
import MediaManagerFile from "./File/File";

import "./style.css";

export type FileTree = {
  [name: string]: FileTree | null;
};

export function buildTree(files: String[]): FileTree {
  const tree: FileTree = {};
  files.forEach((file) => {
    const parts = file.split("/");
    let node = tree;
    for (let i = 0; i < parts.length; i++) {
      if (!node[parts[i]]) node[parts[i]] = i === parts.length - 1 ? null : {};
      if (node[parts[i]] !== null) {
        node = node[parts[i]] as FileTree;
      } else break;
    }
  });
  return tree;
}

export function MmFolder({ tree, path = "" }: { tree: FileTree; path?: string }) {
  const { openFolders, setOpenFolders } = useMediaContext();

  const depth = path.split("/").length - (path ? 0 : 1);

  return Object.entries(tree).map(([name, value]) => {
    const fullPath = path ? `${path}/${name}` : name;
    if (value === null) {
      // File
      return <MediaManagerFile key={fullPath} name={name} fullPath={fullPath} />;
    } else {
      // Folder
      const open = !!openFolders[fullPath];
      return (
        <div key={fullPath} className={`mm-folder mm-folder--depth-${depth}`}>
          <div className={`mm-folder__header${open ? " mm-folder__header--open" : ""}`} onClick={() => setOpenFolders((prev: Record<string, boolean>) => ({ ...prev, [fullPath]: !open }))}>
            <span className="mm-folder__label">
              {open ? "▼" : "▶"} {name}
            </span>
          </div>
          {open && (
            <div className="mm-folder__children">
              <MmFolder key={fullPath + "-children"} tree={value} path={fullPath} />
            </div>
          )}
        </div>
      );
    }
  });
}
