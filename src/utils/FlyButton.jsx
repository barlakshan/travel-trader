import { useEffect, useRef, useState } from "react";
import { FaPlane } from "react-icons/fa";

// Outline call-to-action: fills on hover, a plane slides in, and on click it takes off.
const FlyButton = ({ children, onClick, className = "", pulse = false, ...rest }) => {
  const [takeoff, setTakeoff] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = (e) => {
    setTakeoff(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTakeoff(false), 650);
    onClick?.(e);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`fly-btn ${pulse ? "fly-btn--pulse" : ""} ${takeoff ? "is-takeoff" : ""} ${className}`}
      {...rest}
    >
      {children}
      <span className="fly-btn__plane" aria-hidden="true">
        <FaPlane />
      </span>
    </button>
  );
};

export default FlyButton;
