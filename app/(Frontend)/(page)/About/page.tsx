import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  HeartHandshake,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
  UtensilsCrossed,
  Waves,
} from "lucide-react";

const stats = [
  {
    value: "20+",
    label: "Premium Rooms",
  },
  {
    value: "4.9",
    label: "Guest Rating",
  },
  {
    value: "1000+",
    label: "Happy Guests",
  },
  {
    value: "24/7",
    label: "Guest Assistance",
  },
];

const experiences = [
  {
    icon: BedDouble,
    title: "Comfortable Stays",
    description:
      "Thoughtfully designed rooms created for peaceful mornings, restful nights, and complete comfort.",
  },
  {
    icon: UtensilsCrossed,
    title: "Curated Dining",
    description:
      "Fresh ingredients, warm hospitality, and memorable flavours come together for a refined dining experience.",
  },
  {
    icon: Waves,
    title: "Relax & Reconnect",
    description:
      "Slow down, spend time with the people who matter, and enjoy a stay away from the rush of everyday life.",
  },
];

const values = [
  {
    icon: HeartHandshake,
    title: "Warm Hospitality",
    description:
      "Every guest is welcomed personally and cared for throughout their stay.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Privacy",
    description:
      "A safe, comfortable and private environment where you can simply relax.",
  },
  {
    icon: Leaf,
    title: "Inspired by Nature",
    description:
      "Our spaces are designed around calm surroundings, natural textures and open experiences.",
  },
  {
    icon: Sparkles,
    title: "Attention to Detail",
    description:
      "From preparation to service, the smallest details shape every Sparsh experience.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#f8f5ef] text-[#19342d]">
      {/* HERO */}
      <section className="relative min-h-[82vh] overflow-hidden">
        <Image
          src="/image/f3d9b4cc-953f-4673-bbc8-a1b584323b9c.png"
          alt="Sparsh Canopy Resort"
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

        <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-[1440px] items-end px-5 pb-12 sm:px-8 md:px-12 md:pb-20 lg:px-16">
          <div className="max-w-4xl text-white">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#dec79c]" />

              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f3dfba] sm:text-xs">
                About Sparsh Canopy
              </p>
            </div>

            <h1 className="max-w-4xl font-serif text-[46px] font-medium leading-[0.98] tracking-[-0.03em] sm:text-6xl md:text-7xl lg:text-[88px]">
              More than a stay.
              <span className="block italic text-[#ead7b5]">
                A feeling to remember.
              </span>
            </h1>

            <div className="mt-7 flex max-w-2xl flex-col gap-5 border-l border-white/40 pl-5 sm:pl-7 md:flex-row md:items-end md:justify-between">
              <p className="text-sm leading-7 text-white/80 sm:text-base">
                Sparsh Canopy Resort is a place created for slower mornings,
                meaningful celebrations and moments that stay with you long
                after your visit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#a4773f]">
              Our Story
            </p>

            <h2 className="font-serif text-4xl leading-[1.05] tracking-[-0.03em] text-[#17392f] sm:text-5xl lg:text-[62px]">
              A place designed
              <span className="block italic text-[#947146]">
                around how you feel.
              </span>
            </h2>
          </div>

          <div className="max-w-2xl lg:pt-10">
            <p className="text-lg leading-8 text-[#42544e] sm:text-xl sm:leading-9">
              At Sparsh Canopy, hospitality is not simply about providing a
              beautiful room. It is about creating an atmosphere where people
              feel welcomed, comfortable and genuinely cared for.
            </p>

            <p className="mt-6 text-sm leading-7 text-[#68756f] sm:text-base sm:leading-8">
              From peaceful stays and intimate dinners to celebrations with
              family and friends, every part of the resort has been thoughtfully
              planned to make your time here effortless. Our approach combines
              contemporary comfort with the warmth and personal attention of
              traditional hospitality.
            </p>

            <div className="mt-9 flex items-center gap-3 text-sm font-semibold text-[#17392f]">
              <TreePine size={18} />
              <span>Calm surroundings. Thoughtful hospitality.</span>
            </div>
          </div>
        </div>
      </section>

      {/* STORY IMAGE */}
      <section className="px-4 sm:px-6 lg:px-10">
        <div className="relative mx-auto h-[450px] max-w-[1440px] overflow-hidden rounded-[28px] md:h-[640px] md:rounded-[40px]">
          <Image
            src="/image/image.png"
            alt="Sparsh Canopy Resort property"
            fill
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/15" />

          <div className="absolute bottom-5 left-5 right-5 md:bottom-8 md:left-8 md:right-auto">
            <div className="max-w-sm rounded-[22px] border border-white/20 bg-black/25 p-5 text-white backdrop-blur-md md:p-7">
              <MapPin size={20} className="mb-5 text-[#edd8ad]" />

              <p className="font-serif text-2xl leading-tight">
                Your quiet escape,
                <span className="block italic text-[#ecd8b3]">
                  closer than you think.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="px-5 py-16 sm:px-8 md:px-12 md:py-24 lg:px-16">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 border-y border-[#d9d2c5] lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`py-9 text-center sm:py-12 ${
                index % 2 === 0
                  ? "border-r border-[#d9d2c5]"
                  : "lg:border-r lg:border-[#d9d2c5]"
              } ${index === 1 ? "lg:border-r" : ""} ${
                index === stats.length - 1 ? "lg:border-r-0" : ""
              }`}
            >
              <p className="font-serif text-4xl text-[#17392f] sm:text-5xl">
                {stat.value}
              </p>

              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8b887f] sm:text-xs">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="bg-[#17392f] px-5 py-20 text-white sm:px-8 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto max-w-[1320px]">
          <div className="grid gap-8 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#d7b77d]">
                The Sparsh Experience
              </p>

              <h2 className="max-w-3xl font-serif text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[64px]">
                Everything you need.
                <span className="block italic text-[#d8c39e]">
                  Nothing you don&apos;t.
                </span>
              </h2>
            </div>

            <p className="max-w-lg text-sm leading-7 text-white/60 md:justify-self-end sm:text-base">
              Thoughtful spaces, attentive service and experiences designed
              around comfort rather than complexity.
            </p>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-white/10 bg-white/10 md:grid-cols-3">
            {experiences.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group bg-[#17392f] p-7 transition duration-300 hover:bg-[#1d463a] sm:p-9"
                >
                  <div className="mb-14 flex h-12 w-12 items-center justify-center rounded-full border border-[#d7b77d]/40 text-[#d7b77d]">
                    <Icon size={21} strokeWidth={1.7} />
                  </div>

                  <p className="font-serif text-2xl sm:text-[28px]">
                    {item.title}
                  </p>

                  <p className="mt-4 max-w-xs text-sm leading-7 text-white/55">
                    {item.description}
                  </p>

                  <div className="mt-8 h-px w-8 bg-[#d7b77d]/60 transition-all duration-300 group-hover:w-16" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPLIT STORY */}
      <section className="px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div className="relative h-[520px] overflow-hidden rounded-[28px] sm:h-[620px]">
            <Image
              src="/image/stay-rooms.jpeg"
              alt="Premium room at Sparsh Canopy Resort"
              fill
              className="object-cover"
            />

            <div className="absolute right-5 top-5 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#17392f] backdrop-blur">
              <Star
                size={14}
                className="fill-[#ad7d43] text-[#ad7d43]"
              />
              Crafted for comfort
            </div>
          </div>

          <div>
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#a4773f]">
              Made With Intention
            </p>

            <h2 className="font-serif text-4xl leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
              Luxury that feels
              <span className="block italic text-[#947146]">
                natural, not excessive.
              </span>
            </h2>

            <p className="mt-8 text-base leading-8 text-[#5b6863]">
              We believe the best kind of luxury is felt rather than announced.
              It lives in a room prepared before you arrive, a meal served with
              care, a peaceful corner surrounded by greenery and a team that
              remembers the little things.
            </p>

            <p className="mt-5 text-base leading-8 text-[#5b6863]">
              This philosophy shapes Sparsh Canopy—from our interiors and
              cuisine to the way we welcome every guest.
            </p>

            <div className="mt-10 flex items-center gap-4">
              <div className="h-px w-14 bg-[#b99667]" />

              <p className="font-serif text-xl italic text-[#17392f]">
                Simply thoughtful hospitality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="border-y border-[#e3ddd2] bg-[#f2eee6] px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto max-w-[1320px]">
          <div className="text-center">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#a4773f]">
              What We Believe In
            </p>

            <h2 className="mx-auto max-w-2xl font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">
              The details behind every
              <span className="italic text-[#947146]"> Sparsh.</span>
            </h2>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="rounded-[24px] border border-[#ded6c9] bg-[#faf8f3] p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#17392f] text-[#e5ca99]">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <h3 className="mt-8 font-serif text-2xl text-[#17392f]">
                    {value.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#68736e]">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-[#a4773f]">
                A Glimpse of Sparsh
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.03em] sm:text-5xl">
                Stay. Celebrate. Remember.
              </h2>
            </div>
          </div>

          <div className="grid h-[750px] grid-cols-2 grid-rows-3 gap-3 sm:h-[850px] sm:gap-4 lg:h-[620px] lg:grid-cols-4 lg:grid-rows-2">
            <div className="relative col-span-2 row-span-1 overflow-hidden rounded-[22px] lg:row-span-2">
              <Image
                src="/image/small-weddings.jpeg"
                alt="Sparsh Canopy Resort"
                fill
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="relative overflow-hidden rounded-[22px]">
              <Image
                src="/image/dining.webp"
                alt="Sparsh Canopy dining"
                fill
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="relative overflow-hidden rounded-[22px]">
              <Image
                src="/image/active-gaming.webp"
                alt="Sparsh Canopy experience"
                fill
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="relative overflow-hidden rounded-[22px]">
              <Image
                src="/image/stay-rooms.jpeg"
                alt="Sparsh Canopy room"
                fill
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
            </div>

            <div className="relative overflow-hidden rounded-[22px]">
              <Image
                src="/image/pool-side-party.webp"
                alt="Sparsh Canopy property"
                fill
                className="object-cover transition duration-700 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-4 sm:px-6 sm:pb-6 lg:px-10 lg:pb-10">
        <div className="relative mx-auto min-h-[580px] max-w-[1440px] overflow-hidden rounded-[30px] md:rounded-[40px]">
          <Image
            src="/image/modern-house-swimming-pool-21978628.webp"
            alt="Visit Sparsh Canopy Resort"
            fill
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/50" />

          <div className="relative z-10 flex min-h-[580px] items-center justify-center px-5 py-16 text-center text-white">
            <div className="max-w-3xl">
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.28em] text-[#ecd4a8]">
                Your Escape Awaits
              </p>

              <h2 className="font-serif text-4xl leading-[1.04] tracking-[-0.03em] sm:text-5xl md:text-6xl lg:text-[70px]">
                Come for the stay.
                <span className="block italic text-[#ead4ad]">
                  Leave with a memory.
                </span>
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                Discover thoughtful hospitality, peaceful surroundings and
                experiences made to be remembered at Sparsh Canopy Resort.
              </p>

              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link
                  href="/booking"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#f3e7d1] px-7 py-3.5 text-sm font-semibold text-[#17392f] transition hover:bg-white"
                >
                  Book Your Stay
                  <ArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-full border border-white/40 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-[#17392f]"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}