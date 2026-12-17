import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, EffectCoverflow, Keyboard, A11y } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSlider } from "../../context/SliderContext";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";

const arrowClass =
  "absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-gray-800 shadow-md transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";

const PosterSlider = () => {
  // Holds the Swiper *instance* (set via onSwiper), never the DOM ref.
  const swiperRef = useRef(null);
  const { activeSlideIndex, setActiveSlideIndex, destinations } = useSlider();
  const isFirst = activeSlideIndex === 0;
  const isLast = activeSlideIndex === destinations.length - 1;

  return (
    <div className="relative mx-auto w-full max-w-md px-12">
      <button
        type="button"
        className={`${arrowClass} left-0`}
        onClick={() => swiperRef.current?.slidePrev()}
        disabled={isFirst}
        aria-label="Previous destination"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        className={`${arrowClass} right-0`}
        onClick={() => swiperRef.current?.slideNext()}
        disabled={isLast}
        aria-label="Next destination"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => setActiveSlideIndex(swiper.activeIndex)}
        effect="coverflow"
        grabCursor
        centeredSlides
        initialSlide={activeSlideIndex}
        slidesPerView="auto"
        keyboard={{ enabled: true }}
        coverflowEffect={{
          rotate: 40,
          stretch: 0,
          depth: 120,
          modifier: 1,
          slideShadows: true,
        }}
        pagination={{ clickable: true }}
        modules={[EffectCoverflow, Pagination, Keyboard, A11y]}
        className="pb-10!"
        style={{
          "--swiper-theme-color": "#42a8bb",
          "--swiper-pagination-bullet-inactive-color": "#ffffff",
          "--swiper-pagination-bullet-inactive-opacity": "0.6",
        }}
      >
        {destinations.map((place) => (
          <SwiperSlide key={place.id} className="w-48! sm:w-56!">
            <div className="group relative aspect-[2/3] overflow-hidden rounded-xl shadow-2xl">
              <img
                src={place.slide}
                alt={place.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                draggable={false}
              />
              <span className="card-shine" aria-hidden="true" />
              <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/75 via-black/10 to-transparent p-4">
                <div>
                  <h3 className="text-xl font-bold">{place.name}</h3>
                  <p className="text-xs text-white/85">{place.tagline}</p>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default PosterSlider;
