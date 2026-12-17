// Script title that "writes" itself in, a dashed flight route with a plane,
// then the main heading.
const SectionHeading = ({ script, children, className = "" }) => (
  <header className={`text-center ${className}`}>
    <h2
      className="font-script text-5xl text-brand md:text-7xl"
      data-aos="write"
      data-aos-duration="1400"
    >
      {script}
    </h2>
    <svg
      viewBox="0 0 220 30"
      className="mx-auto mt-1 h-6 w-44 text-brand"
      data-aos="write"
      data-aos-duration="1200"
      data-aos-delay="600"
      aria-hidden="true"
    >
      <path
        d="M8 22 Q 80 4 150 16 T 196 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 8"
      />
      <circle cx="8" cy="22" r="3" fill="currentColor" />
      <path
        transform="translate(206 11) rotate(-12) scale(0.6)"
        fill="currentColor"
        d="M13 0C13-1.2 11-1.6 9-1.6L-9-1.6-12 0-9 1.6 9 1.6C11 1.6 13 1.2 13 0ZM3-1.5-3-11-6-11-2-1.5ZM3 1.5-3 11-6 11-2 1.5ZM-8-1.5-11-6-12.5-6-11-1.5ZM-8 1.5-11 6-12.5 6-11 1.5Z"
      />
    </svg>
    <div data-aos="fade-up" data-aos-delay="150">
      {children}
    </div>
  </header>
);

export default SectionHeading;
