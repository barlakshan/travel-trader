import { Link } from "react-scroll";
import { FaFacebook, FaYoutube, FaWhatsapp } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";
import logo from "../../assets/bg/logo.png";
import { navLinks, socialLinks } from "../../data/destinations";
import { useSlider } from "../../context/SliderContext";

const socials = [
  { href: socialLinks.youtube, label: "YouTube", Icon: FaYoutube },
  { href: socialLinks.instagram, label: "Instagram", Icon: FiInstagram },
  { href: socialLinks.whatsapp, label: "WhatsApp", Icon: FaWhatsapp },
  { href: socialLinks.facebook, label: "Facebook", Icon: FaFacebook },
];

const Footer = () => {
  const year = new Date().getFullYear();
  const { destinations } = useSlider();

  return (
    <footer className="border-t border-white/10 bg-[#001e16] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <img src={logo} alt="Travel Trader" className="h-12 w-auto" />
          <p className="mt-4 max-w-sm text-white/70">
            Handpicked tours across Sri Lanka, from leopard safaris in Yala to
            misty hikes in Ella and the colonial streets of Galle.
          </p>
          <ul className="mt-6 flex gap-5 text-xl">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="transition hover:text-brand"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-semibold uppercase tracking-wider text-brand">Explore</h3>
          <ul className="mt-4 space-y-2 text-white/75">
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  href="#"
                  smooth
                  duration={600}
                  offset={-80}
                  className="cursor-pointer transition hover:text-white"
                >
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-semibold uppercase tracking-wider text-brand">Destinations</h3>
          <ul className="mt-4 space-y-2 text-white/75">
            {destinations.map((d) => (
              <li key={d.id}>
                {d.name} · {d.region}
              </li>
            ))}
            <li>Udawalawe</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-sm text-white/60">
        <a
          href="https://lakshanbar.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-2 hover:text-white hover:underline"
        >
          © {year} Travel Trader. All Rights Reserved.
        </a>
      </div>
    </footer>
  );
};

export default Footer;
