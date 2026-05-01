import "./CloseButton.css";

type CloseButtonProps = {
  onClose: () => void;
};

export function CloseButton({ onClose }: CloseButtonProps) {
  return (
    <div
      className="ui-close-button"
      onMouseDownCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
    ></div>
  );
}
export default CloseButton;
