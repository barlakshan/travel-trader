import { BsHexagonFill } from "react-icons/bs";
import { useSlider } from "../../context/SliderContext";

// Which side of the timeline the text sits on (desktop), and how big the
// opposite diamond image is. Mirrors the original design.
const layout = [
  { side: "right", size: "lg" },
  { side: "right", size: "sm" },
  { side: "left", size: "lg" },
  { side: "left", size: "sm" },
  { side: "right", size: "sm" },
];

const sizeClass = {
  lg: "h-56 w-56 sm:h-64 sm:w-64 lg:h-80 lg:w-80",
  sm: "h-36 w-36 sm:h-44 sm:w-44 lg:h-52 lg:w-52",
};

const MostAttractive = () => {
  const { activeDestination: info } = useSlider();

  return (
    <section id="most" className="bg-ink py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <header className="text-center">
          <h2
            className="font-script text-5xl text-brand md:text-7xl"
            data-aos="fade-up"
          >
            Why visit?
          </h2>
          <p
            className="mt-2 text-3xl font-medium leading-tight md:text-5xl"
            data-aos="fade-up"
            data-aos-delay="150"
          >
            Most Attractive Places <br /> in{" "}
            <span key={info.id} className="fade-in inline-block">
              {info.region}
            </span>
          </p>
        </header>

        <div className="relative mt-14 space-y-12 lg:mt-20 lg:space-y-2">
          {/* Timeline line: left on mobile, centred on desktop */}
          <div
            className="absolute bottom-0 left-4 top-0 w-px -translate-x-1/2 bg-white/70 lg:left-1/2"
            aria-hidden="true"
          />

          {info.highlights.map((item, i) => {
            const { side, size } = layout[i % layout.length];
            const textLeft = side === "left";
            const img = info.gallery[i];

            return (
              <article
                key={i}
                className="relative grid grid-cols-[2rem_1fr] items-center gap-x-5 gap-y-5 lg:grid-cols-[1fr_2rem_1fr] lg:gap-x-12"
              >
                {/* Marker */}
                <div className="col-start-1 row-span-2 flex justify-center self-start pt-1 lg:col-start-2 lg:row-span-1 lg:row-start-1 lg:self-center lg:pt-0">
                  <BsHexagonFill
                    className="rotate-90 text-3xl text-brand-dark"
                    aria-hidden="true"
                  />
                </div>

                {/* Text */}
                <div
                  className={`col-start-2 lg:row-start-1 ${
                    textLeft ? "lg:col-start-1 lg:text-right" : "lg:col-start-3"
                  }`}
                  data-aos={textLeft ? "fade-right" : "fade-left"}
                >
                  <div key={`${info.id}-${i}`} className="fade-in">
                    <h3 className="text-lg font-semibold text-brand">
                      {item.title}
                    </h3>
                    <p className="mt-1 max-w-md text-white/85 lg:inline-block">
                      {item.text}
                    </p>
                  </div>
                </div>

                {/* Diamond image */}
                {img && (
                  <div
                    className={`col-start-2 lg:row-start-1 ${
                      textLeft
                        ? "lg:col-start-3 lg:justify-self-start"
                        : "lg:col-start-1 lg:justify-self-end"
                    }`}
                    data-aos={textLeft ? "fade-left" : "fade-right"}
                    data-aos-delay="150"
                  >
                    <div
                      className={`diamond group overflow-hidden ${sizeClass[size]}`}
                    >
                      {/* fade wrapper is separate so its animation doesn't block the hover zoom */}
                      <div key={img} className="fade-in h-full w-full">
                        <img
                          src={img}
                          alt={`${item.title}, ${info.region}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MostAttractive;
