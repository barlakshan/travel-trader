import { useCallback, useEffect, useMemo, useState } from "react";
import { SliderContext } from "./SliderContext";
import { destinations as builtInDestinations } from "../data/destinations";

const AppContext = ({ children }) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  // Tours added from the admin dashboard, appended after the built-in ones.
  const [customTours, setCustomTours] = useState([]);
  // Destination pre-selected in the booking form (set by the "Book Now" buttons).
  const [bookingDestination, setBookingDestination] = useState(
    builtInDestinations[0].id
  );

  const refreshTours = useCallback(
    () =>
      fetch("/api/tours")
        .then((r) => (r.ok ? r.json() : []))
        .then((tours) => Array.isArray(tours) && setCustomTours(tours))
        // API offline: the site still works with the built-in tours.
        .catch(() => {}),
    []
  );

  useEffect(() => {
    refreshTours();
  }, [refreshTours]);

  const value = useMemo(() => {
    const destinations = [...builtInDestinations, ...customTours];
    return {
      destinations,
      builtInIds: builtInDestinations.map((d) => d.id),
      refreshTours,
      activeSlideIndex,
      setActiveSlideIndex,
      activeDestination: destinations[activeSlideIndex] ?? destinations[0],
      bookingDestination,
      setBookingDestination,
    };
  }, [activeSlideIndex, bookingDestination, customTours, refreshTours]);

  return (
    <SliderContext.Provider value={value}>{children}</SliderContext.Provider>
  );
};

export default AppContext;
