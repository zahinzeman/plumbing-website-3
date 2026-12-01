import type {
  BlogPostItem,
  CmsBundle,
  CmsSectionsMap,
  FaqItem,
  ServiceItem,
  TestimonialItem,
} from "./cms-types";

export const DEFAULT_SECTIONS: CmsSectionsMap = {
  site_settings: {
    businessName: "CorePlumb",
    logoUrl: "",
    logoMarkSvg: "",
    phoneDisplay: "+1 (555) 221-4456",
    phoneTel: "+15552214456",
    email: "info@coreplumb.com",
    address: "123 Main St. Anytown, USA",
    socialLinks: [
      { id: "fb", platform: "facebook", url: "https://facebook.com", label: "Facebook" },
      { id: "ig", platform: "instagram", url: "https://instagram.com", label: "Instagram" },
      { id: "x", platform: "x", url: "https://x.com", label: "X" },
      { id: "rd", platform: "reddit", url: "https://reddit.com", label: "Reddit" },
    ],
    trustpilotUrl: "https://www.trustpilot.com/",
    trustpilotText: "100+ 5 star rating on Trust Pilot",
    trustpilotAvatars: [
      "https://framerusercontent.com/images/gawrkwRyyC40pColKMwnRqzptlI.jpg",
      "https://framerusercontent.com/images/GvIIYiCvs1fSYrsqT9kkYqRv4Y.jpg",
      "https://framerusercontent.com/images/Oaq3OkXGEqvwFM2Dh3l0EOcXw6s.jpg",
    ],
    primaryColor: "#1C6BCF",
    fontFamily: "Google Sans Flex",
    seoTitle: "CorePlumb | Licensed Plumbers & Handyman Services",
    seoDescription:
      "From leaks to installs, CorePlumb shows up on time and leaves your place clean. 24/7 licensed plumbers, transparent upfront pricing, serving USA.",
    ogImage: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    faviconUrl: "",
    notificationEmail: "info@coreplumb.com",
    sendCustomerConfirmation: true,
    customerConfirmationSubject: "We received your quote request — CorePlumb",
    customerConfirmationBody:
      "Thanks for contacting CorePlumb! A licensed plumbing specialist will review your request and reply within one business hour.",
    turnstileEnabled: false,
  },
  navigation: {
    links: [
      { id: "nav-home", label: "Home", href: "/#home" },
      { id: "nav-services", label: "Services", href: "/#services-grid" },
      { id: "nav-about", label: "About Us", href: "/#about" },
      { id: "nav-blog", label: "Blog", href: "/#blog" },
      { id: "nav-testimonials", label: "Testimonials", href: "/#testimonials" },
      { id: "nav-faq", label: "FAQ", href: "/#faq" },
    ],
    ctaLabel: "Get Free Quote",
  },
  hero: {
    backgroundImage: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    backgroundAlt: "Close-up of a plumber's hands fitting copper pipes and valves",
    backgroundFocalPoint: "50% 50%",
    darknessOverlay: 0,
    badgeText: "100+ 5 star rating on Trust Pilot",
    heading: "Dedicated Plumbing & Handyman Services Company",
    paragraph:
      "From leaks to installs, CorePlumb™ shows up on time and leaves your place clean. Serving USA.",
    tabResidentialLabel: "Residential",
    tabCommercialLabel: "Commercial",
    firstNameLabel: "First Name",
    firstNamePlaceholder: "Jane",
    lastNameLabel: "Last Name",
    lastNamePlaceholder: "Smith",
    emailLabel: "Email",
    emailPlaceholder: "janesmith@email.com",
    serviceLabel: "Select Service",
    servicePlaceholder: "Select…",
    submitLabel: "Get Free Quote",
    successHeading: "Thanks, {firstName}!",
    successBody: "We've got your request and will reply within one business hour.",
    successResetLabel: "Send another request",
    errorBannerText: "Something went wrong. Please try again or call +1 (555) 221-4456.",
  },
  choose_us: {
    heading: "Choose Us For Your Plumbing Needs",
    paragraph:
      "From quick fixes to whole-home water filtration, our crews arrive prepared, explain the work clearly, and leave every space cleaner than they found it.",
    checklist: [
      "Expert Licensed Plumbers",
      "Transparent Pricing",
      "24/7 Emergency Response",
    ],
    buttonLabel: "Contact Us",
    buttonHref: "/#home",
    photo: "https://framerusercontent.com/images/pznYmOIZcPm7sbMMOuBMQEJvg.png",
    photoAlt: "Smiling licensed plumber in navy overalls and cap",
    photoFocalPoint: "50% 20%",
    stat1: {
      icon: "medal",
      value: "100+",
      numericValue: 100,
      suffix: "+",
      label: "5 star rating on Trust Pilot",
    },
    stat2: {
      icon: "thumbs-up",
      value: "99%",
      numericValue: 99,
      suffix: "%",
      label: "Customer satisfaction",
    },
  },
  services_section: {
    heading: "Services we Provide",
    paragraph:
      "From quick fixes to whole-home water filtration, our crews arrive prepared, explain the work clearly, and leave every space cleaner than they found it.",
  },
  testimonials_section: {
    eyebrow: "TESTIMONIALS",
    heading: "Happy Customers Say",
    subtitle:
      "Warm words from homeowners who trusted us with emergency fixes, upgrades, and cleaner water.",
    marqueeSpeedSeconds: 110,
  },
  cta: {
    backgroundPhoto: "https://framerusercontent.com/images/lYoUZDPatySIr63Ju1bxj1Qfo.png",
    backgroundPhotoAlt: "Plumber working on chrome pipes",
    cutoutFigure: "https://framerusercontent.com/images/aJKu89IQ2KEQADOI8FfrZE2XciI.png",
    cutoutFigureAlt: "Licensed plumber in yellow hard hat holding clipboard",
    overlayOpacity: 90,
    headingLine1: "Having a problem?",
    headingLine2: "We'll fix it today!",
    paragraph:
      "Tell us what's happening and we'll confirm the right specialist, arrival window, and upfront estimate.",
    callLabel: "Call Us",
    secondaryButtonLabel: "Get a Quote",
    secondaryButtonHref: "/#home",
  },
  faq_section: {
    heading: "Quick Answers To Questions You May Have",
    paragraph:
      "Not sure where to start? These are the things homeowners ask before scheduling a service visit.",
    buttonLabel: "Contact Us",
    buttonHref: "/#home",
  },
  blog_section: {
    eyebrow: "OUR BLOG",
    heading: "Stay Up-to-Date with Plumbing Tips and Trends",
    postsToShow: 3,
  },
  footer: {
    blurb: "At CorePlumb, we understand the importance of having a reliable plumbing system.",
    servicesHeading: "Services We Provide",
    contactHeading: "Contact Info",
    copyrightText: "Copyright © {year} CorePlumb",
    privacyLabel: "Privacy Policy",
  },
  privacy_policy: {
    title: "Privacy Policy",
    lastUpdated: "June 2026",
    body: `<h2>1. Information We Collect</h2>
<p>When you request a plumbing quote or contact CorePlumb, we collect the contact details you submit—such as your first name, last name, email address, customer type (Residential or Commercial), and requested plumbing service.</p>
<h2>2. How We Use Your Information</h2>
<p>We use your information solely to respond to your service inquiry, prepare an upfront estimate, schedule licensed plumbing technicians, and improve our customer support. We never sell or rent your personal data to third parties.</p>
<h2>3. Data Retention &amp; Security</h2>
<p>Quote requests are stored securely in our database with strict role-based access controls. You may request deletion of your contact details at any time by emailing <a href="mailto:info@coreplumb.com">info@coreplumb.com</a> or calling <a href="tel:+15552214456">+1 (555) 221-4456</a>.</p>
<h2>4. Contact Us</h2>
<p>CorePlumb<br/>123 Main St. Anytown, USA<br/>Email: info@coreplumb.com<br/>Phone: +1 (555) 221-4456</p>`,
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "svc-1",
    slug: "pipe-installation",
    title: "Pipe Installation",
    short_description: "New fitting & full repiping for homes and businesses",
    icon: "pipe",
    cover_image: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    cover_image_alt: "Copper pipe installation and valve fitting",
    cover_focal_point: "50% 50%",
    body: `<h2>Precision Copper &amp; PEX Repiping</h2>
<p>Whether you are building an addition, replacing aging galvanized lines, or upgrading water pressure throughout your property, CorePlumb delivers clean, code-compliant pipe installation built to last for decades.</p>
<h3>What's Included</h3>
<ul>
<li>Full pressure &amp; flow diagnostics before work begins</li>
<li>Type L copper, PEX-A, and brass manifold options</li>
<li>Minimal drywall disruption and complete site cleanup</li>
<li>Upfront flat-rate quote and workmanship warranty</li>
</ul>`,
    seo_title: "Pipe Installation & Whole-Home Repiping | CorePlumb",
    seo_description: "New pipe fitting and full copper or PEX repiping for residential and commercial properties.",
    sort_order: 1,
    published: true,
  },
  {
    id: "svc-2",
    slug: "drain-cleaning",
    title: "Drain Cleaning",
    short_description: "Fast clearing of clogged sinks, tubs, and main lines",
    icon: "drain",
    cover_image: "https://framerusercontent.com/images/lYoUZDPatySIr63Ju1bxj1Qfo.png",
    cover_image_alt: "Plumber clearing and servicing drain lines",
    cover_focal_point: "50% 50%",
    body: `<h2>Clear Stubborn Clogs Without Harsh Chemicals</h2>
<p>Slow drains and recurring backups are often signs of deeper buildup in your branch or main sewer lines. Our technicians use motorized augers and hydro-jetting equipment to restore full flow safely.</p>
<h3>Common Drain Issues We Solve</h3>
<ul>
<li>Kitchen sink grease &amp; disposal blockages</li>
<li>Shower, tub, and bathroom floor drains</li>
<li>Main sewer line root intrusion and scale removal</li>
<li>Video camera inspection to verify clear pipes</li>
</ul>`,
    seo_title: "Drain Cleaning & Hydro-Jetting Services | CorePlumb",
    seo_description: "Fast, clean clearing of clogged sinks, showers, tubs, and main sewer lines.",
    sort_order: 2,
    published: true,
  },
  {
    id: "svc-3",
    slug: "water-heater-repair",
    title: "Water Heater Repair",
    short_description: "Install, service & replace tank and tankless units",
    icon: "heater",
    cover_image: "https://framerusercontent.com/images/SmYE1W5z8tCRekNLWWn3QaNhaC0.jpg",
    cover_image_alt: "Technician servicing water heater piping",
    cover_focal_point: "50% 50%",
    body: `<h2>Reliable Hot Water for Every Room</h2>
<p>From pilot light and thermostat failures to full high-efficiency tankless conversions, CorePlumb repairs and installs all major gas, electric, and hybrid heat-pump water heaters.</p>
<h3>Our Water Heater Services</h3>
<ul>
<li>Same-day tank and tankless diagnostics &amp; repair</li>
<li>Annual descaling, flushing, and anode rod replacement</li>
<li>Expansion tank, mixing valve, and recirculation pump installs</li>
<li>Old unit haul-away and full code-compliant venting</li>
</ul>`,
    seo_title: "Water Heater Repair & Tankless Installation | CorePlumb",
    seo_description: "Expert installation, service, and replacement for tank and tankless water heaters.",
    sort_order: 3,
    published: true,
  },
  {
    id: "svc-4",
    slug: "emergency-plumbing",
    title: "Emergency Plumbing",
    short_description: "24/7 callouts for burst pipes and urgent failures",
    icon: "emergency",
    cover_image: "https://framerusercontent.com/images/vOswIrNMG5ICtpnpwRtCIzjN3k.png",
    cover_image_alt: "Frozen burst pipe valve requiring emergency service",
    cover_focal_point: "50% 50%",
    body: `<h2>24/7 Rapid Dispatch When Every Minute Counts</h2>
<p>Burst pipes, active ceiling leaks, and overflowing mains cannot wait until morning. CorePlumb keeps fully stocked emergency trucks ready day and night to stop water damage fast.</p>
<h3>Emergency Callout Protocol</h3>
<ul>
<li>Immediate phone guidance to shut off your main valve safely</li>
<li>Priority dispatch with real-time technician arrival updates</li>
<li>Permanent, code-approved repairs with upfront emergency pricing</li>
</ul>`,
    seo_title: "24/7 Emergency Plumbing Services | CorePlumb",
    seo_description: "Round-the-clock emergency plumbers for burst pipes, severe leaks, and urgent plumbing failures.",
    sort_order: 4,
    published: true,
  },
  {
    id: "svc-5",
    slug: "bathroom-remodeling",
    title: "Bathroom Remodeling",
    short_description: "Fixtures, toilets, showers, and vanity upgrades",
    icon: "bathtub",
    cover_image: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    cover_image_alt: "Modern bathroom plumbing fixture rough-in",
    cover_focal_point: "50% 50%",
    body: `<h2>Clean Rough-Ins &amp; Showroom Fixture Installations</h2>
<p>Upgrading a powder room or transforming your primary bath? We handle rough-in valve relocation, drain realignment, freestanding tub installations, smart toilets, and dual-sink vanities.</p>
<h3>Remodeling Capabilities</h3>
<ul>
<li>Thermostatic shower valves, rain heads, and body sprays</li>
<li>Wall-hung and comfort-height toilet replacements</li>
<li>Curbless shower drains and vanity supply upgrades</li>
</ul>`,
    seo_title: "Bathroom Remodeling Plumbing & Fixtures | CorePlumb",
    seo_description: "Licensed plumbing for bathroom remodeling: showers, tubs, toilets, vanities, and fixture upgrades.",
    sort_order: 5,
    published: true,
  },
  {
    id: "svc-6",
    slug: "leak-detection",
    title: "Leak Detection",
    short_description: "Find and fix hidden leaks before they cause damage",
    icon: "droplet",
    cover_image: "https://framerusercontent.com/images/lYoUZDPatySIr63Ju1bxj1Qfo.png",
    cover_image_alt: "Plumber checking pipe joints for hidden leaks",
    cover_focal_point: "50% 50%",
    body: `<h2>Non-Invasive Pinpoint Leak Detection</h2>
<p>Unexplained spikes in your water bill, warm spots on the floor, or faint musty odors often point to hidden slab or behind-wall leaks. We locate the exact source before opening a single wall.</p>
<h3>Diagnostic Tools &amp; Fixes</h3>
<ul>
<li>Acoustic and thermal imaging leak detection</li>
<li>Pressure-drop isolation testing for hot and cold lines</li>
<li>Targeted repair with minimal surface disruption</li>
</ul>`,
    seo_title: "Hidden Leak Detection & Repair | CorePlumb",
    seo_description: "Accurate non-invasive leak detection and pipe repair before water damage spreads.",
    sort_order: 6,
    published: true,
  },
  {
    id: "svc-7",
    slug: "sewer-line-service",
    title: "Sewer Line Service",
    short_description: "Inspection, repair, and replacement of sewer lines",
    icon: "sewer",
    cover_image: "https://framerusercontent.com/images/SmYE1W5z8tCRekNLWWn3QaNhaC0.jpg",
    cover_image_alt: "Sewer line inspection and repair",
    cover_focal_point: "50% 50%",
    body: `<h2>Camera Inspection &amp; Trenchless Sewer Repair</h2>
<p>Before digging up your yard, see the exact condition of your main sewer lateral in HD video. We offer spot repairs, trenchless lining, and full main replacements.</p>
<h3>Sewer Services</h3>
<ul>
<li>HD fiber-optic sewer camera inspections with footage</li>
<li>Hydro-jetting for heavy grease and tree roots</li>
<li>Cleanout installation and main line replacement</li>
</ul>`,
    seo_title: "Sewer Line Inspection, Repair & Replacement | CorePlumb",
    seo_description: "Video camera sewer inspections, hydro-jetting, and main sewer line repairs.",
    sort_order: 7,
    published: true,
  },
  {
    id: "svc-8",
    slug: "water-filtration",
    title: "Water Filtration",
    short_description: "Whole-home filtration and softener installation",
    icon: "filtration",
    cover_image: "https://framerusercontent.com/images/XRAGTmdxjMgYRYj40Jp6XsUhP2s.jpg",
    cover_image_alt: "Whole-home water filtration manifold installation",
    cover_focal_point: "50% 50%",
    body: `<h2>Cleaner, Better-Tasting Water From Every Tap</h2>
<p>Hard minerals, chlorine taste, and sediment wear down water heaters and fixtures while drying out skin and hair. CorePlumb designs and installs custom whole-home filtration and water softeners.</p>
<h3>Systems We Install</h3>
<ul>
<li>Whole-house carbon and sediment filtration tanks</li>
<li>Salt-based and salt-free water softening systems</li>
<li>Under-sink reverse osmosis (RO) drinking water taps</li>
</ul>`,
    seo_title: "Whole-Home Water Filtration & Softeners | CorePlumb",
    seo_description: "Professional installation of whole-home water filtration systems and water softeners.",
    sort_order: 8,
    published: true,
  },
  {
    id: "svc-9",
    slug: "sump-pump-services",
    title: "Sump Pump Services",
    short_description: "Install and repair pumps that keep basements dry and flood-free.",
    icon: "sump",
    cover_image: "https://framerusercontent.com/images/lYoUZDPatySIr63Ju1bxj1Qfo.png",
    cover_image_alt: "Sump pump and check valve service",
    cover_focal_point: "50% 50%",
    body: `<h2>Keep Your Basement Dry Through Heavy Storms</h2>
<p>A failing float switch or undersized sump pump can flood a finished basement in minutes. We test, repair, and upgrade primary and battery-backup sump pump systems.</p>
<h3>Sump Pump Protection</h3>
<ul>
<li>Cast-iron primary submersible pump installations</li>
<li>Marine battery backup systems for power outages</li>
<li>Silent check valves and exterior discharge line routing</li>
</ul>`,
    seo_title: "Sump Pump Installation & Battery Backup | CorePlumb",
    seo_description: "Reliable sump pump installation, repair, and battery backup systems to prevent basement flooding.",
    sort_order: 9,
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    quote:
      "Their crew arrived quickly, explained the leak clearly, and fixed everything the same afternoon. No upselling, no surprises on the bill.",
    name: "Michael Davis",
    source: "Review on Google",
    avatar: "https://framerusercontent.com/images/LTlNHzip8MHrO2JVE2LLGdqpi0A.jpg",
    stars: 5,
    row_number: 1,
    sort_order: 1,
    published: true,
  },
  {
    id: "test-2",
    quote:
      "Booked online after midnight and had a plumber at the door by 9 AM. The water heater swap was smooth and priced exactly as quoted.",
    name: "Sarah Thompson",
    source: "Review on Yelp",
    avatar: "https://framerusercontent.com/images/to442zuHEdGaow0gjSmNT5yzc.jpg",
    stars: 5,
    row_number: 1,
    sort_order: 2,
    published: true,
  },
  {
    id: "test-3",
    quote:
      "CorePlumb installed our whole-home filtration system in under four hours. Clean work, clear communication, and easy online payment.",
    name: "James Carter",
    source: "Review on Google",
    avatar: "https://framerusercontent.com/images/v8v51XbpODgo9Cp1mE5csE5J3M.jpg",
    stars: 5,
    row_number: 1,
    sort_order: 3,
    published: true,
  },
  {
    id: "test-4",
    quote:
      "A burst pipe flooded our basement at 2 AM. CorePlumb had a team here within the hour and saved us from major damage. Absolute heroes.",
    name: "Emily Rodriguez",
    source: "Review on Facebook",
    avatar: "https://framerusercontent.com/images/b7RRa7PNFkFmO1ooARZlEyJbio.jpg",
    stars: 5,
    row_number: 2,
    sort_order: 1,
    published: true,
  },
  {
    id: "test-5",
    quote:
      "Transparent pricing, no guessing games. They walked me through every step of the re-pipe and left the house spotless. Won't call anyone else.",
    name: "Robert Kim",
    source: "Review on HomeAdvisor",
    avatar: "https://framerusercontent.com/images/kwPQKPtChEqqEllORLhNsXng.jpg",
    stars: 5,
    row_number: 2,
    sort_order: 2,
    published: true,
  },
  {
    id: "test-6",
    quote:
      "Third time using CorePlumb — for a clog, a leak, and now a full bathroom re-pipe. Consistent quality every single time. Highly recommend.",
    name: "Linda Peters",
    source: "Review on Yelp",
    avatar: "https://framerusercontent.com/images/WSG9zO2gwuXvFGlvYx1WZH4numg.jpg",
    stars: 5,
    row_number: 2,
    sort_order: 3,
    published: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "What are the benefits of water filtration?",
    answer:
      "Cleaner taste, fewer mineral deposits, and better protection for appliances, fixtures, and pipes.",
    sort_order: 1,
    published: true,
    open_by_default: true,
  },
  {
    id: "faq-2",
    question: "How quickly can you arrive?",
    answer:
      "Emergency calls are prioritized. Most local visits can be scheduled the same day or the next morning.",
    sort_order: 2,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-3",
    question: "Do you provide estimates first?",
    answer:
      "Yes. We give you a clear, upfront estimate before any work starts, so there are no surprises on the bill.",
    sort_order: 3,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-4",
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit and debit cards, cash, and checks. Financing options are also available for larger jobs — just ask.",
    sort_order: 4,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-5",
    question: "Are your plumbers licensed and insured?",
    answer:
      "Yes — every plumber on our team is fully licensed and insured. You're protected, and the work meets local code, every time.",
    sort_order: 5,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-6",
    question: "Do you offer 24/7 emergency service?",
    answer:
      "Yes. Burst pipes and major leaks don't wait, so we're on call day and night for urgent plumbing emergencies.",
    sort_order: 6,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-7",
    question: "What areas do you serve?",
    answer:
      "We serve New York and the surrounding areas. Not sure if you're in our zone? Give us a call and we'll confirm right away.",
    sort_order: 7,
    published: true,
    open_by_default: false,
  },
  {
    id: "faq-8",
    question: "Do you guarantee your work?",
    answer:
      "Absolutely. We back every job with a workmanship guarantee — if something isn't right, we'll make it right.",
    sort_order: 8,
    published: true,
    open_by_default: false,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "blog-1",
    slug: "tankless-vs-tank-water-heaters-which-is-right-for-you",
    title: "Tankless vs Tank Water Heaters: Which Is Right for You?",
    published_date: "2026-06-24",
    excerpt:
      "Tankless vs tank water heaters compared — cost, efficiency, lifespan, and space. Find out which type is the right fit for your home and budget.",
    cover_image: "https://framerusercontent.com/images/SmYE1W5z8tCRekNLWWn3QaNhaC0.jpg",
    cover_image_alt: "Plumber working on water heater pipes inside a cabinet",
    cover_focal_point: "50% 50%",
    body: `<p>Choosing between a traditional storage tank water heater and an on-demand tankless unit comes down to how your household uses hot water, your utility setup, and how long you plan to stay in your home.</p>
<h2>Upfront Cost vs. Long-Term Operating Savings</h2>
<p>Storage tank heaters cost less upfront and install quickly using existing gas or electrical lines. Tankless systems have a higher initial price—especially if venting or gas line sizing needs an upgrade—but heat water only when a tap opens, trimming standby energy losses.</p>
<h2>Lifespan and Maintenance</h2>
<ul>
<li><strong>Storage Tank:</strong> Typically lasts 8–12 years with annual flushing and anode checks.</li>
<li><strong>Tankless:</strong> Often lasts 15–20+ years when descaled annually to prevent mineral buildup.</li>
</ul>
<h2>Space and Peak Demand</h2>
<p>Wall-mounted tankless units free up closet or basement floor space and deliver continuous hot water for back-to-back showers. However, running multiple high-flow fixtures simultaneously requires careful BTU sizing. Need a recommendation tailored to your home? Request a free CorePlumb estimate.</p>`,
    seo_title: "Tankless vs Tank Water Heaters: Which Is Right for You? | CorePlumb",
    seo_description:
      "Compare cost, efficiency, lifespan, and sizing of tankless vs traditional tank water heaters.",
    status: "published",
    scheduled_for: null,
  },
  {
    id: "blog-2",
    slug: "how-to-prevent-frozen-pipes-this-winter",
    title: "How to Prevent Frozen Pipes This Winter",
    published_date: "2026-06-23",
    excerpt:
      "Learn how to prevent frozen pipes this winter with simple steps to insulate, seal, and protect your plumbing — plus what to do if a pipe freezes",
    cover_image: "https://framerusercontent.com/images/vOswIrNMG5ICtpnpwRtCIzjN3k.png",
    cover_image_alt: "Frozen red plumbing valve with icicles",
    cover_focal_point: "50% 50%",
    body: `<p>When temperatures plunge below freezing, water trapped inside uninsulated pipes expands and can split copper, PVC, or PEX lines—causing thousands of dollars in hidden water damage once it thaws.</p>
<h2>5 Essential Winterization Steps</h2>
<ol>
<li><strong>Disconnect outdoor hoses</strong> and shut off interior isolation valves feeding exterior hose bibbs.</li>
<li><strong>Insulate exposed lines</strong> in crawlspaces, attics, and garages with foam pipe sleeves or heat tape.</li>
<li><strong>Seal cold drafts</strong> around sill plates, rim joists, and foundation penetrations.</li>
<li><strong>Open sink cabinet doors</strong> on exterior walls during deep freezes so warm room air circulates.</li>
<li><strong>Let a thin trickle drip</strong> from vulnerable faucets overnight during extreme cold snaps.</li>
</ol>
<h2>What to Do If a Pipe Freezes</h2>
<p>Never use an open flame to thaw a pipe. Shut off the main water valve, gently warm the line with a hair dryer starting near the faucet, or call CorePlumb's 24/7 emergency crew for safe thawing and inspection.</p>`,
    seo_title: "How to Prevent Frozen Pipes This Winter | CorePlumb",
    seo_description:
      "Simple steps to insulate, seal, and protect plumbing from freezing temperatures this winter.",
    status: "published",
    scheduled_for: null,
  },
  {
    id: "blog-3",
    slug: "5-signs-you-need-a-plumber-before-its-too-late",
    title: "5 Signs You Need a Plumber Before It's Too Late",
    published_date: "2026-06-22",
    excerpt:
      "Learn the 5 warning signs your home needs a plumber — from low water pressure to high bills. Catch problems early and avoid costly repairs.",
    cover_image: "https://framerusercontent.com/images/SmYE1W5z8tCRekNLWWn3QaNhaC0.jpg",
    cover_image_alt: "Plumber inspecting under-cabinet piping",
    cover_focal_point: "50% 50%",
    body: `<p>Major plumbing emergencies rarely happen without warning. Spotting early symptoms lets you fix a small valve or joint issue before it turns into soaked drywall or a backed-up main line.</p>
<h2>Watch Out for These 5 Warning Signs</h2>
<ul>
<li><strong>Sudden Drop in Water Pressure:</strong> Often caused by hidden pipe leaks, failing pressure regulators, or corroded supply lines.</li>
<li><strong>Unexplained Jump in Your Water Bill:</strong> A silent toilet flapper leak or underground supply pinhole can waste hundreds of gallons a week.</li>
<li><strong>Slow Drains Across Multiple Fixtures:</strong> When both a tub and toilet drain sluggishly, the blockage is likely in your main sewer lateral.</li>
<li><strong>Discolored or Rusty Water:</strong> Brown hot water frequently points to a corroding water heater tank nearing failure.</li>
<li><strong>Gurgling Sounds or Sewer Odors:</strong> Indicates venting issues or partial main-line obstructions that need camera inspection.</li>
</ul>
<p>Notice any of these signs? Book a fast inspection with CorePlumb for clear diagnostics and upfront pricing.</p>`,
    seo_title: "5 Signs You Need a Plumber Before It's Too Late | CorePlumb",
    seo_description:
      "Spot low water pressure, rising bills, slow drains, and other early plumbing warning signs.",
    status: "published",
    scheduled_for: null,
  },
];

export const DEFAULT_CMS_BUNDLE: CmsBundle = {
  sections: DEFAULT_SECTIONS,
  services: DEFAULT_SERVICES,
  blogPosts: DEFAULT_BLOG_POSTS,
  testimonials: DEFAULT_TESTIMONIALS,
  faqs: DEFAULT_FAQS,
};
