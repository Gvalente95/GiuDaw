import usePlayback from "./usePlayback";
import useInput from "./useInput";
import useLoad from "./useLoad";
import useUpdateScheme from "./useUpdateScheme";

export function useGlobalAppHooks() {
  usePlayback();
  useUpdateScheme();
  useLoad();
  const { handleKeyDown, handleKeyUp, handleMouseDown, handleMouseUp } = useInput();
  return { handleKeyDown, handleKeyUp, handleMouseDown, handleMouseUp };
}
