import { useGlobalContext, useGlobalContextMerged } from "contexts/_index";
import { useSettingsContext } from "contexts/_index";

import { batchUploadFiles } from "services/project/load";
import { togglePanelVisibility } from "utils/toggle/panel";

import { SimpleButton } from "shared/ui";
import MenuBar from "shared/ui/Containers/MenuBar/MenuBar";
import { buildMediaManagerCtxOpts } from "shared/contextMenuOptions/MediaManager/mediaManagerCtx";

import { MmFolder, buildTree } from "./Folder/Folder";
import MmDraggedRegion from "./DraggedRegion/DraggedRegion";
import MmAudioPreviewPanel from "./AudioPreview/AudioPreview";
import MmSearchBar from "./SearchBar/SearchBar";
import useMediaManagerHooks from "./hooks";

import "./style.css";

function MmMediaManager() {
    const allContext = useGlobalContext();
    const allContextMerged = useGlobalContextMerged();
    const { mediaContext } = allContext;
    const { loading, error, audioPreviewRef, selectedFilePath, files, draggedRegion } =
        mediaContext;

    useMediaManagerHooks();

    const title = "Media Manager";
    const Spinner = () => (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
            }}
        >
            <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ animation: "spin 1s linear infinite" }}
            >
                <circle
                    cx="24"
                    cy="24"
                    r="20"
                    stroke="#2196f3"
                    strokeWidth="4"
                    strokeDasharray="31.4 31.4"
                    strokeLinecap="round"
                />
            </svg>
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );

    if (loading) return <Spinner />;
    if (error)
        return (
            <div className="mm-media-manager__error-container">
                <div className="mm-media-manager__error">Error: {error}</div>
                <SimpleButton
                    style={{ width: "60px" }}
                    label="Retry"
                    onClick={() => batchUploadFiles(allContext)}
                />
            </div>
        );

    const tree = buildTree(files);
    return (
        <>
            {draggedRegion && <MmDraggedRegion draggedRegion={draggedRegion} />}
            <div
                className="mm-media-manager"
                id="MediaManager"
                tabIndex={0}
                onContextMenu={(e) => buildMediaManagerCtxOpts(e.nativeEvent, allContextMerged)}
            >
                <MmSearchBar />
                <div className="mm-media-manager__file-tree">
                    <MmFolder tree={tree} />
                </div>
                {selectedFilePath && (
                    <div className="mm-media-manager__audio-preview">
                        <MmAudioPreviewPanel ref={audioPreviewRef} />
                    </div>
                )}
            </div>
        </>
    );
}

export default MmMediaManager;
