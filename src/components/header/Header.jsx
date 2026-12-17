import { FaFacebook, FaYoutube, FaWhatsapp } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";
import { scroller } from "react-scroll";
import Slider from "../../utils/slider/Slider";
import FlyButton from "../../utils/FlyButton";
import { useSlider } from "../../context/SliderContext";
import { socialLinks } from "../../data/destinations";
import "./Header.css";

const socials = [
  { href: socialLinks.youtube, label: "YouTube", Icon: FaYoutube },
  { href: socialLinks.instagram, label: "Instagram", Icon: FiInstagram },
  { href: socialLinks.whatsapp, label: "WhatsApp", Icon: FaWhatsapp },
  { href: socialLinks.facebook, label: "Facebook", Icon: FaFacebook },
];

const Header = () => {
  const { activeDestination: tour, setBookingDestination } = useSlider();

  const handleBook = () => {
    setBookingDestination(tour.id);
    scroller.scrollTo("booking", { smooth: true, duration: 600, offset: -80 });
  };

  const videosUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${tour.name} Sri Lanka travel`
  )}`;

  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-12 px-5 py-10 md:px-10 lg:flex-row lg:gap-6 lg:py-16">
      {/* Left: title & CTA */}
      <div className="w-full text-center lg:w-1/2 lg:text-left">
        {/* key forces the fade-in animation to replay on change */}
        <div key={tour.id} className="fade-in">
          <h1 className="text-6xl font-extrabold leading-[0.95] sm:text-8xl xl:text-[144px]">
            Explore <br />
            <span className="tour" data-tour={tour.name} aria-label={tour.name}>
              {[...tour.name].map((ch, i) => (
                <span key={i} className="tour-letter" style={{ "--i": i }} aria-hidden="true">
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
          </h1>
          <p className="relative mx-auto mt-10 max-w-xl font-semibold text-white/90 sm:mt-14 lg:mx-0">
            {tour.intro}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 lg:justify-start">
          <FlyButton
            onClick={handleBook}
            pulse
            className="rounded-full border-2 border-accent px-7 py-2 text-lg font-semibold text-white"
          >
            Book Now
          </FlyButton>
          <a
            href={videosUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2"
          >
            <FaYoutube className="text-3xl text-red-600 transition group-hover:scale-110" />
            <span className="group-hover:underline">Watch videos like this</span>
          </a>
        </div>
      </div>

      {/* Right: slider & socials */}
      <div className="flex w-full flex-col items-center lg:w-1/2">
        <Slider />
        <ul className="mt-4 flex gap-5 text-xl">
          {socials.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-block transition duration-300 hover:-translate-y-1 hover:scale-125 hover:text-brand"
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Header;
