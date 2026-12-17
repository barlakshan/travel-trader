import { scroller } from "react-scroll";
import { useSlider } from "../context/SliderContext";

// Call-to-action that scrolls to the booking form, optionally pre-selecting a destination.
const BookTour = ({ className = "", destinationId }) => {
  const { setBookingDestination } = useSlider();

  const handleClick = () => {
    if (destinationId) setBookingDestination(destinationId);
    scroller.scrollTo("booking", { smooth: true, duration: 600, offset: -80 });
  };

  return (
    <div className={`flex ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        className="border-2 border-brand px-12 py-1 font-display text-3xl uppercase tracking-wide text-brand transition hover:border-white hover:text-white sm:px-16"
      >
        Book a Tour
      </button>
    </div>
  );
};

export default BookTour;
