import { createContext, useContext } from "react";

export const SliderContext = createContext(null);

export const useSlider = () => {
  const ctx = useContext(SliderContext);
  if (!ctx) {
    throw new Error("useSlider must be used inside <AppContext>");
  }
  return ctx;
};
