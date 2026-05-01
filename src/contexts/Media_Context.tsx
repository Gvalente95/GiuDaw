import React, { createContext, useContext, useRef, useState, ReactNode, RefObject } from "react";
import { Player } from "tone";
import { setIfDefined } from "utils/edit/set";

export interface MediaContext_SaveType {
  // FT-FUNC
  // FT-CONST
  // FT-STATE
  // FT-REF
}
const MediaContext_FactoryValues = {
  // F-FUNC

  isPlaying: false,
  playhead: 0,
  previewAudioBuffer: null,
  error: null,
  audioBuffers: {},
  startTime: null,
  selectedFilePath: null,
  selectedFileIndex: -1,
  files: [],
  openFolders: {},
  draggedRegion: null,
  draggedRegionMouse: { x: 0, y: 0 },
  filteredSearch: "",
  loading: true,
  // F-CONST
  // F-STATE
  // F-REF
};

export interface MediaContext_Type {
  mediaContext_Reset: any;
  mediaContext_Load: (data: any) => void;
  mediaContext_GetSavedValues: () => MediaContext_SaveType;
  // T-FUNC
  draggedRegion: any;
  setDraggedRegion: React.Dispatch<React.SetStateAction<any>>;
  draggedRegionMouse: { x: number; y: number };
  setDraggedRegionMouse: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  playhead: number;
  setPlayhead: React.Dispatch<React.SetStateAction<number>>;
  previewAudioBuffer: any;
  setPreviewAudioBuffer: React.Dispatch<React.SetStateAction<any>>;
  audioBuffers: Record<string, any>;
  setAudioBuffers: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  startTime: number | null;
  setStartTime: React.Dispatch<React.SetStateAction<number | null>>;
  selectedFilePath: string | null;
  setSelectedFilePath: React.Dispatch<React.SetStateAction<string | null>>;
  selectedFileIndex: number;
  setSelectedFileIndex: React.Dispatch<React.SetStateAction<number>>;
  files: string[];
  setFiles: React.Dispatch<React.SetStateAction<string[]>>;
  openFolders: Record<string, boolean>;
  setOpenFolders: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  filteredSearch: string;
  setFilteredSearch: React.Dispatch<React.SetStateAction<string>>;
  error: string | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  // T-STATE
  audioPreviewRef: RefObject<any>;
  previewCanvasRef: RefObject<any>;
  playerRef: RefObject<any>;
  // T-REF
  // T-CONST
}

const MediaContextObject = createContext<MediaContext_Type | undefined>(undefined);

export function useMediaContext(): MediaContext_Type {
  const ctx = useContext(MediaContextObject);
  if (!ctx) throw new Error("useMediaContext must be used within MEDIA_PROVIDER");
  return ctx;
}

export function MEDIA_PROVIDER({ children }: { children: ReactNode }) {
  function mediaContext_Load(data: any) {
    setIfDefined(data.isPlaying, setIsPlaying);
    setIfDefined(data.playhead, setPlayhead);
    setIfDefined(data.previewAudioBuffer, setPreviewAudioBuffer);
    setIfDefined(data.error, setError);
    setIfDefined(data.audioBuffers, setAudioBuffers);
    setIfDefined(data.startTime, setStartTime);
    setIfDefined(data.selectedFilePath, setSelectedFilePath);
    setIfDefined(data.selectedFileIndex, setSelectedFileIndex);
    setIfDefined(data.files, setFiles);
    setIfDefined(data.openFolders, setOpenFolders);
    setIfDefined(data.loading, setLoading);
    // RELOAD
  }
  function mediaContext_Reset() {
    mediaContext_Load(MediaContext_FactoryValues);
  }

  function mediaContext_GetSavedValues(): MediaContext_SaveType {
    return {
      // SAVE
    };
  }

  // D-CONST
  const [isPlaying, setIsPlaying] = useState<boolean>(MediaContext_FactoryValues.isPlaying);
  const [playhead, setPlayhead] = useState<number>(MediaContext_FactoryValues.playhead);
  const [previewAudioBuffer, setPreviewAudioBuffer] = useState<any>(MediaContext_FactoryValues.previewAudioBuffer);
  const [error, setError] = useState<string | null>(MediaContext_FactoryValues.error);
  const [audioBuffers, setAudioBuffers] = useState<Record<string, any>>(MediaContext_FactoryValues.audioBuffers);
  const [startTime, setStartTime] = useState<number | null>(MediaContext_FactoryValues.startTime);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(MediaContext_FactoryValues.selectedFilePath);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(MediaContext_FactoryValues.selectedFileIndex);
  const [files, setFiles] = useState<string[]>(MediaContext_FactoryValues.files);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>(MediaContext_FactoryValues.openFolders);
  const [draggedRegion, setDraggedRegion] = useState<any>(MediaContext_FactoryValues.draggedRegion);
  const [draggedRegionMouse, setDraggedRegionMouse] = useState<{ x: number; y: number }>(MediaContext_FactoryValues.draggedRegionMouse);
  const [loading, setLoading] = useState<boolean>(MediaContext_FactoryValues.loading);
  const [filteredSearch, setFilteredSearch] = useState<string>(MediaContext_FactoryValues.filteredSearch);
  // D-STATE

  const playerRef = useRef<Player>(null);
  const audioPreviewRef = useRef<any>(null);
  const previewCanvasRef = useRef<any>(null);
  // D-REF

  const value: MediaContext_Type = {
    mediaContext_Reset,
    mediaContext_Load,
    mediaContext_GetSavedValues,
    // V-FUNC

    // V-CONST

    draggedRegion,
    setDraggedRegion,
    draggedRegionMouse,
    setDraggedRegionMouse,
    isPlaying,
    setIsPlaying,
    playhead,
    setPlayhead,
    previewAudioBuffer,
    setPreviewAudioBuffer,
    audioBuffers,
    setAudioBuffers,
    startTime,
    setStartTime,
    selectedFilePath,
    setSelectedFilePath,
    selectedFileIndex,
    setSelectedFileIndex,
    files,
    setFiles,
    openFolders,
    setOpenFolders,
    filteredSearch,
    setFilteredSearch,
    error,
    setError,
    // V-STATE
    playerRef,
    audioPreviewRef,
    previewCanvasRef,
    loading,
    setLoading,
    // V-REF
  };

  return <MediaContextObject.Provider value={value}>{children}</MediaContextObject.Provider>;
}
