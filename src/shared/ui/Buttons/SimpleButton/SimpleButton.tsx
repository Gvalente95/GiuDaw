import "../Button.css";
import "./style.css";

interface SimpleButtonProps {
  label: string;
  onClick: any;
  style?: {};
}
export function SimpleButton({ label, onClick, style = {} }: SimpleButtonProps) {
  return (
    <div className="button ui-simple-button" onMouseDown={onClick} style={style}>
      {label}
    </div>
  );
}

export default SimpleButton;
