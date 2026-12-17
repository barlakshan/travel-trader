import { useCallback, useEffect, useMemo, useState } from "react";
import { SliderContext } from "./SliderContext";
import { destinations as builtInDestinations } from "../data/destinations";
import { applyOverride } from "../data/builtInImages";

const AppContext = ({ children }) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  // From the API: tours added in the admin dashboard, and edits to the built-in ones.
  const [customTours, setCustomTours] = useState([]);
  const [overrides, setOverrides] = useState({});
  const [hidden, setHidden] = useState([]); // built-in tours deleted by the admin
  // Destination pre-selected in the booking form (set by the "Book Now" buttons).
  const [bookingDestination, setBookingDestination] = useState(
    builtInDestinations[0].id
  );

  const refreshTours = useCallback(
    () =>
      fetch("/api/tours")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          setCustomTours(Array.isArray(data.tours) ? data.tours : []);
          setOverrides(data.overrides && typeof data.overrides === "object" ? data.overrides : {});
          setHidden(Array.isArray(data.hidden) ? data.hidden : []);
        })
        // API offline: the site still works with the built-in tours.
        .catch(() => {}),
    []
  );

  useEffect(() => {
    refreshTours();
  }, [refreshTours]);

  const value = useMemo(() => {
    const builtIns = builtInDestinations.map((d) => applyOverride(d, overrides[d.id]));
    const destinations = [...builtIns.filter((d) => !hidden.includes(d.id)), ...customTours];
    // If the pre-selected tour was deleted, fall back to the first one still on the site.
    const selected = destinations.some((d) => d.id === bookingDestination)
      ? bookingDestination
      : destinations[0]?.id;
    return {
      destinations,
      builtInIds: builtInDestinations.map((d) => d.id),
      editedBuiltInIds: Object.keys(overrides),
      deletedBuiltIns: builtIns.filter((d) => hidden.includes(d.id)),
      refreshTours,
      activeSlideIndex,
      setActiveSlideIndex,
      activeDestination: destinations[activeSlideIndex] ?? destinations[0],
      bookingDestination: selected,
      setBookingDestination,
    };
  }, [activeSlideIndex, bookingDestination, customTours, overrides, hidden, refreshTours]);

  return (
    <SliderContext.Provider value={value}>{children}</SliderContext.Provider>
  );
};

export default AppContext;
