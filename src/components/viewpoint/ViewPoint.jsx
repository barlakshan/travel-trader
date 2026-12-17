import { useState } from "react";
import { BiSolidCalendar } from "react-icons/bi";
import { FiMapPin } from "react-icons/fi";
import BookTour from "../../utils/BookTour";

import ravanaImg from "../../assets/ella/ella2.jpg";
import galleImg from "../../assets/galle/gallew.jpg";
import beachImg from "../../assets/hambantota/beach.jpg";
import udawaleweImg from "../../assets/udawalawe/udawalawe.webp";

const viewpoints = [
  {
    title: "Ravana Falls",
    location: "Ella",
    text: "Cool off beneath one of Sri Lanka's widest waterfalls, set in the green hills just outside Ella.",
    season: "Year round",
    query: "Ravana Falls, Ella, Sri Lanka",
    img: ravanaImg,
    destinationId: "ella",
  },
  {
    title: "Galle Fort Ramparts",
    location: "Galle",
    text: "Walk the old Dutch fort walls at sunset with the lighthouse on one side and the ocean on the other.",
    season: "Nov – Apr",
    query: "Galle Fort, Sri Lanka",
    img: galleImg,
    destinationId: "galle",
  },
  {
    title: "Southern Coastline",
    location: "Hambantota",
    text: "White sand, palm groves and turquoise water stretching along the quiet southern coast.",
    season: "Dec – Apr",
    query: "Hambantota Beach, Sri Lanka",
    img: beachImg,
    destinationId: "yala",
  },
  {
    title: "Udawalawe National Park",
    location: "Udawalawe",
    text: "Grasslands famous for herds of wild elephants, peacocks and colourful birdlife.",
    season: "May – Sep",
    query: "Udawalawe National Park, Sri Lanka",
    img: udawaleweImg,
    destinationId: null,
  },
];

const mapsUrl = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const ViewPoint = () => {
  const [selected, setSelected] = useState(2);
  const current = viewpoints[selected];

  return (
    <section id="viewpoint" className="bg-ink py-20 lg:py-28">
      <header className="px-5 text-center">
        <h2 className="font-script text-5xl text-brand md:text-7xl" data-aos="fade-up">
          View Point
        </h2>
        <p
          className="mt-2 text-3xl font-medium leading-tight md:text-5xl"
          data-aos="fade-up"
          data-aos-delay="150"
        >
          Discover our Tourist <br /> Viewpoints
        </p>
      </header>

      <div className="mt-12 flex flex-col-reverse gap-10 lg:mt-16 lg:flex-row lg:items-center lg:gap-0">
        {/* List */}
        <div className="flex w-full flex-col gap-2 px-5 md:px-10 lg:w-[42%] lg:px-0 lg:pl-16 xl:pl-24">
          <ul className="flex flex-col gap-2">
            {viewpoints.map((vp, index) => {
              const active = selected === index;
              return (
                <li
                  key={vp.title}
                  className={`relative border-l-4 pr-12 transition-colors duration-300 ${
                    active
                      ? "border-brand bg-accent/45"
                      : "border-transparent hover:bg-white/5"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-pressed={active}
                    className="flex w-full gap-5 py-4 pl-5 text-left sm:gap-8"
                  >
                    <span className="text-2xl font-semibold text-white/80">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-lg font-semibold">{vp.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-brand">
                        <FiMapPin aria-hidden="true" /> {vp.location}
                      </span>
                      <span className="mt-2 block text-white/85">{vp.text}</span>
                    </span>
                  </button>
                  <a
                    href={mapsUrl(vp.query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-4 ml-[4.25rem] inline-block font-semibold transition hover:text-brand sm:ml-[5.25rem]"
                  >
                    View Route →
                  </a>

                  {active && (
                    <p className="vertical-text absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 text-sm font-semibold">
                      <BiSolidCalendar aria-hidden="true" className="rotate-180" />
                      {vp.season}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <BookTour
            className="mt-8 justify-center lg:justify-start"
            destinationId={current.destinationId}
          />
        </div>

        {/* Image (cross-fade) */}
        <div className="relative h-[320px] w-full overflow-hidden sm:h-[450px] lg:h-[650px] lg:w-[58%]">
          {viewpoints.map((vp, index) => (
            <img
              key={vp.title}
              src={vp.img}
              alt={vp.title}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                selected === index ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 to-transparent p-6">
            <p className="text-xl font-semibold">{current.title}</p>
            <p className="text-sm text-white/80">Best time to visit: {current.season}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ViewPoint;
