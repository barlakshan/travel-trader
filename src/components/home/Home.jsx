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

          {/* Dashed flight route with a plane flying along it */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              id="hero-route"
              className="flight-route"
              d="M-60 760 C 260 700, 380 330, 720 360 S 1180 170, 1500 90"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <g className="flight-plane">
              <path
                d="M13 0C13-1.2 11-1.6 9-1.6L-9-1.6-12 0-9 1.6 9 1.6C11 1.6 13 1.2 13 0ZM3-1.5-3-11-6-11-2-1.5ZM3 1.5-3 11-6 11-2 1.5ZM-8-1.5-11-6-12.5-6-11-1.5ZM-8 1.5-11 6-12.5 6-11 1.5Z"
                fill="#fff"
                transform="scale(1.6)"
                style={{ filter: "drop-shadow(0 0 6px rgba(66,168,187,0.9))" }}
              />
              <animateMotion dur="16s" repeatCount="indefinite" rotate="auto">
                <mpath href="#hero-route" />
              </animateMotion>
            </g>
          </svg>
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
