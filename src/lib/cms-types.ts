export type FontFamilyOption =
  | "Google Sans Flex"
  | "Plus Jakarta Sans"
  | "Inter"
  | "DM Sans";

export interface SocialLink {
  id: string;
  platform: "facebook" | "instagram" | "x" | "reddit" | "youtube" | "linkedin";
  url: string;
  label: string;
}

export interface SiteSettings {
  businessName: string;
  logoUrl: string;
  logoMarkSvg: string;
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  address: string;
  socialLinks: SocialLink[];
  trustpilotUrl: string;
  trustpilotText: string;
  trustpilotAvatars: string[];
  primaryColor: string;
  fontFamily: FontFamilyOption;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  faviconUrl: string;
  notificationEmail: string;
  sendCustomerConfirmation: boolean;
  customerConfirmationSubject: string;
  customerConfirmationBody: string;
  turnstileEnabled: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface NavigationData {
  links: NavLinkItem[];
  ctaLabel: string;
}

export interface HeroData {
  backgroundImage: string;
  backgroundAlt: string;
  backgroundFocalPoint: string;
  darknessOverlay: number; // 0 to 60 (%), default 0 (or user-adjusted)
  badgeText: string;
  heading: string;
  paragraph: string;
  tabResidentialLabel: string;
  tabCommercialLabel: string;
  firstNameLabel: string;
  firstNamePlaceholder: string;
  lastNameLabel: string;
  lastNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  serviceLabel: string;
  servicePlaceholder: string;
  submitLabel: string;
  successHeading: string;
  successBody: string;
  successResetLabel: string;
  errorBannerText: string;
}

export interface StatCardData {
  icon: string;
  value: string;
  numericValue: number;
  suffix: string;
  label: string;
}

export interface ChooseUsData {
  heading: string;
  paragraph: string;
  checklist: string[];
  buttonLabel: string;
  buttonHref: string;
  photo: string;
  photoAlt: string;
  photoFocalPoint: string;
  stat1: StatCardData;
  stat2: StatCardData;
}

export interface ServicesSectionData {
  heading: string;
  paragraph: string;
}

export interface TestimonialsSectionData {
  eyebrow: string;
  heading: string;
  subtitle: string;
  marqueeSpeedSeconds: number;
}

export interface CtaData {
  backgroundPhoto: string;
  backgroundPhotoAlt: string;
  cutoutFigure: string;
  cutoutFigureAlt: string;
  overlayOpacity: number; // 0 to 100, default 90
  headingLine1: string;
  headingLine2: string;
  paragraph: string;
  callLabel: string;
  secondaryButtonLabel: string;
  secondaryButtonHref: string;
}

export interface FaqSectionData {
  heading: string;
  paragraph: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface BlogSectionData {
  eyebrow: string;
  heading: string;
  postsToShow: number;
}

export interface FooterData {
  blurb: string;
  servicesHeading: string;
  contactHeading: string;
  copyrightText: string;
  privacyLabel: string;
}

export interface PrivacyPolicyData {
  title: string;
  lastUpdated: string;
  body: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  icon: string;
  cover_image: string;
  cover_image_alt: string;
  cover_focal_point: string;
  body: string;
  seo_title: string;
  seo_description: string;
  sort_order: number;
  published: boolean;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  published_date: string;
  excerpt: string;
  cover_image: string;
  cover_image_alt: string;
  cover_focal_point: string;
  body: string;
  seo_title: string;
  seo_description: string;
  status: "draft" | "published" | "scheduled";
  scheduled_for: string | null;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  source: string;
  avatar: string;
  stars: number;
  row_number: 1 | 2;
  sort_order: number;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  published: boolean;
  open_by_default: boolean;
}

export interface QuoteRequestItem {
  id: string;
  created_at: string;
  customer_type: "residential" | "commercial";
  first_name: string;
  last_name: string;
  email: string;
  service: string;
  page_url: string | null;
  user_agent: string | null;
  status: "new" | "contacted" | "closed";
  notes: string;
}

export interface MediaAssetItem {
  id: string;
  storage_path: string;
  public_url: string;
  variants: Record<string, string>;
  filename: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  focal_point: string;
  created_at: string;
}

export interface CmsSectionsMap {
  site_settings: SiteSettings;
  navigation: NavigationData;
  hero: HeroData;
  choose_us: ChooseUsData;
  services_section: ServicesSectionData;
  testimonials_section: TestimonialsSectionData;
  cta: CtaData;
  faq_section: FaqSectionData;
  blog_section: BlogSectionData;
  footer: FooterData;
  privacy_policy: PrivacyPolicyData;
}

export type CmsSectionKey = keyof CmsSectionsMap;

export interface CmsBundle {
  sections: CmsSectionsMap;
  services: ServiceItem[];
  blogPosts: BlogPostItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}
