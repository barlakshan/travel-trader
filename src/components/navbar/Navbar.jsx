import { useEffect, useState } from "react";
import { Link } from "react-scroll";
import { Menu, X } from "lucide-react";
import logo from "../../assets/bg/logo.png";
import { navLinks } from "../../data/destinations";

const SCROLL_OFFSET = -80;

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when switching to desktop width.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const linkProps = {
    spy: true,
    smooth: true,
    offset: SCROLL_OFFSET,
    duration: 600,
    href: "#",
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "bg-ink/90 shadow-lg backdrop-blur" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <Link
          to="home"
          {...linkProps}
          spy={false}
          className="shrink-0 cursor-pointer"
          aria-label="Travel Trader home"
        >
          <img src={logo} alt="Travel Trader" className="h-10 w-auto md:h-12" />
        </Link>

        {/* Desktop menu */}
        <ul className="hidden items-center gap-12 rounded-full bg-[#37b0c0]/60 px-12 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white backdrop-blur lg:flex xl:gap-20">
          {navLinks.map((menu) => (
            <li key={menu.to}>
              <Link
                to={menu.to}
                {...linkProps}
                activeClass="border-white!"
                className="cursor-pointer border-b-2 border-transparent pb-0.5 transition-colors hover:border-white"
              >
                {menu.title}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile toggle */}
        <button
          type="button"
          className="rounded-md p-2 text-white lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <ul
        id="mobile-menu"
        className={`overflow-hidden px-5 text-sm font-bold uppercase text-white transition-[max-height] duration-300 lg:hidden ${
          open ? "max-h-80 pb-4" : "max-h-0"
        }`}
      >
        {navLinks.map((menu) => (
          <li key={menu.to}>
            <Link
              to={menu.to}
              {...linkProps}
              activeClass="text-brand!"
              onClick={() => setOpen(false)}
              className="block cursor-pointer border-b border-white/10 py-3 hover:text-brand"
            >
              {menu.title}
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
};

export default Navbar;
