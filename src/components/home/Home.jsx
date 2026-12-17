import { useEffect } from "react";
import Aos from "aos";
import "aos/dist/aos.css";
import { useSlider } from "../../context/SliderContext";
import Navbar from "../navbar/Navbar";
import Header from "../header/Header";
import MostAttractive from "../mostattractive/MostAttractive";
import ViewPoint from "../viewpoint/ViewPoint";
import Booking from "../booking/Booking";
import Footer from "../footer/Footer";

const Home = () => {
  const { activeSlideIndex, destinations } = useSlider();

  useEffect(() => {
    Aos.init({ once: true, duration: 800, offset: 80 });
  }, []);

  // Content height changes when the destination changes; let AOS recalc positions.
  useEffect(() => {
    Aos.refresh();
  }, [activeSlideIndex]);

  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />

      <section id="home" className="relative isolate min-h-screen pt-24">
        {/* Cross-fading background, one layer per destination */}
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {destinations.map((d, i) => (
            <div
              key={d.id}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
                i === activeSlideIndex ? "opacity-100" : "opacity-0"
              }`}
              style={{ backgroundImage: `url(${d.background})` }}
            />
          ))}
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/30" />
        </div>

        <Header />
      </section>

      <MostAttractive />
      <ViewPoint />
      <Booking />
      <Footer />
    </div>
  );
};

export default Home;
