// Single source of truth for every destination shown on the page.
// The hero, slider, background and "Most Attractive" section all read from here,
// so changing the active slide keeps the whole page in sync.

import yalaSlide from "../assets/hambantota/yala.webp";
import yalaBg from "../assets/bg/bg5.jpg";
import hImg1 from "../assets/hambantota/himg1.jpg";
import hImg2 from "../assets/hambantota/himg2.jpg";
import hImg3 from "../assets/hambantota/himg3.jpg";
import hImg5 from "../assets/hambantota/hibg5.jpg";

import ellaSlide from "../assets/ella/ellaimg4.jpg";
import ellaBg from "../assets/bg/bg3.jpg";
import ellaImg1 from "../assets/ella/ellabg.jpg";
import ellaImg2 from "../assets/ella/ella5.jpg";
import ellaImg3 from "../assets/ella/ellaimg3.jpg";
import ellaImg5 from "../assets/ella/ella2.jpg";

import galleSlide from "../assets/galle/gallew.jpg";
import galleBg from "../assets/galle/hikkaduwa.jpg";
import galleImg1 from "../assets/galle/galle.png";
import galleImg2 from "../assets/galle/galle2.webp";
import galleImg3 from "../assets/galle/galle5.png";
import galleImg4 from "../assets/galle/galle3.png";
import galleImg5 from "../assets/galle/bg2.png";

export const destinations = [
  {
    id: "yala",
    name: "Yala",
    region: "Hambantota",
    tagline: "Experience wildlife in its natural habitat",
    intro:
      "Experience the beauty and wildlife of Yala National Park. Immerse yourself in breathtaking landscapes and unique natural environments.",
    slide: yalaSlide,
    background: yalaBg,
    gallery: [yalaSlide, hImg2, hImg1, hImg3, hImg5],
    highlights: [
      {
        title: "Hambantota",
        text: "Located on Sri Lanka's southern coast, Hambantota is rich in natural beauty, wildlife and cultural heritage. From quiet beaches to national parks, it offers something for every traveller.",
      },
      {
        title: "Yala National Park",
        text: "Home to one of the highest leopard densities in the world, Yala is also roamed by elephants, sloth bears, crocodiles and hundreds of bird species.",
      },
      {
        title: "Bundala National Park",
        text: "A protected wetland famous for migratory birds. Between September and March, flocks of greater flamingos gather in its shallow lagoons.",
      },
      {
        title: "Kataragama Devalaya",
        text: "The Ruhunu Maha Kataragama Devalaya draws Hindu, Buddhist and Muslim pilgrims alike. Its serene setting makes it a great place for reflection.",
      },
      {
        title: "Tissamaharama",
        text: "An ancient royal town with a towering white stupa and a peaceful lake, ideal as a base for early-morning safaris.",
      },
    ],
  },
  {
    id: "ella",
    name: "Ella",
    region: "Ella",
    tagline: "Scenic mountain views and tea plantations",
    intro:
      "Experience the beauty of Ella's misty hills. Immerse yourself in rolling tea estates, waterfalls and some of the island's most scenic train rides.",
    slide: ellaSlide,
    background: ellaBg,
    gallery: [ellaImg1, ellaImg2, ellaImg3, ellaSlide, ellaImg5],
    highlights: [
      {
        title: "Ella Town",
        text: "A charming hill town known for its breathtaking scenery, lush tea plantations and relaxed atmosphere. A paradise for nature lovers and adventure seekers alike.",
      },
      {
        title: "Nine Arch Bridge",
        text: "An iconic colonial-era railway viaduct built entirely of stone, brick and cement. Time your visit to watch the blue train cross through the jungle.",
      },
      {
        title: "Little Adam's Peak",
        text: "An easy, rewarding hike through tea gardens that ends with sweeping views across the Ella Gap.",
      },
      {
        title: "Ravana Falls",
        text: "One of the widest waterfalls in the country, tumbling down a rocky cliff just a short drive from town.",
      },
      {
        title: "Ella Rock",
        text: "A longer trek along the railway line and through eucalyptus forest, rewarded with a panoramic view over the southern plains.",
      },
    ],
  },
  {
    id: "galle",
    name: "Galle",
    region: "Galle",
    tagline: "Historic fort and colonial architecture",
    intro:
      "Experience the charm of Galle's coastline. Immerse yourself in colonial streets, golden beaches and warm tropical waters.",
    slide: galleSlide,
    background: galleBg,
    gallery: [galleImg1, galleImg2, galleImg3, galleImg4, galleImg5],
    highlights: [
      {
        title: "Galle",
        text: "A historic coastal city known for its colonial charm, stunning beaches and cultural heritage. A perfect blend of history and tropical beauty.",
      },
      {
        title: "Galle Fort",
        text: "A UNESCO World Heritage Site built by the Portuguese and later fortified by the Dutch. Its cobblestone streets, colonial buildings and ocean views are fascinating to explore.",
      },
      {
        title: "Unawatuna Beach",
        text: "A sheltered, crescent-shaped bay with calm water, perfect for swimming, snorkelling and long sunset dinners by the sea.",
      },
      {
        title: "Hikkaduwa",
        text: "A lively beach town with a coral reef sanctuary where sea turtles are often spotted close to shore.",
      },
      {
        title: "Japanese Peace Pagoda",
        text: "A tranquil white stupa on Rumassala hill, overlooking the jungle and the Indian Ocean.",
      },
    ],
  },
];

export const socialLinks = {
  youtube: "https://www.youtube.com/",
  instagram: "https://www.instagram.com/",
  whatsapp: "https://www.whatsapp.com/",
  facebook: "https://www.facebook.com/",
};

export const navLinks = [
  { title: "Home", to: "home" },
  { title: "Reason", to: "most" },
  { title: "View Point", to: "viewpoint" },
  { title: "Book Now", to: "booking" },
];
