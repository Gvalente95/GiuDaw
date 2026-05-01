import "./ExpandButton.css";

type ExpandButtonProps = {
  onClick: () => void;
};
export function ExpandButton({ onClick }: ExpandButtonProps) {
  return (
    <div className="ui-expand-button" onClick={onClick}>
      <div className="ui-expand-button__bar ui-expand-button__bar--horizontal"></div>
      <div className="ui-expand-button__bar ui-expand-button__bar--vertical"></div>
    </div>
  );
}
export default ExpandButton;
