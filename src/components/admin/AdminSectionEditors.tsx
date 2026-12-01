"use client";

import React from "react";
import type {
  CmsSectionKey,
  CmsSectionsMap,
  FontFamilyOption,
} from "@/lib/cms-types";
import { MediaPickerField } from "./AdminMediaPicker";

function Field({
  label,
  value,
  onChange,
  type = "text",
  rows,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#071312] mb-1">
        {label}
      </label>
      {rows ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#002454]"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-[#002454]"
        />
      )}
    </div>
  );
}

export function AdminSectionEditor({
  sectionKey,
  sections,
  onChange,
}: {
  sectionKey: CmsSectionKey;
  sections: CmsSectionsMap;
  onChange: <K extends CmsSectionKey>(key: K, next: CmsSectionsMap[K]) => void;
}) {
  if (sectionKey === "hero") {
    const h = sections.hero;
    const set = (patch: Partial<typeof h>) => onChange("hero", { ...h, ...patch });
    return (
      <div className="space-y-4">
        <MediaPickerField
          label="Hero Background Photo"
          value={h.backgroundImage}
          altValue={h.backgroundAlt}
          focalValue={h.backgroundFocalPoint}
          onChangeUrl={(backgroundImage) => set({ backgroundImage })}
          onChangeAlt={(backgroundAlt) => set({ backgroundAlt })}
          onChangeFocal={(backgroundFocalPoint) =>
            set({ backgroundFocalPoint })
          }
        />

        <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-[#071312]">
              Hero Image Darkness Overlay ({h.darknessOverlay ?? 0}%)
            </label>
            <span className="text-xs text-[#5E6870]">0% – 60% black</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={h.darknessOverlay ?? 0}
            onChange={(e) =>
              set({ darknessOverlay: Number(e.target.value) })
            }
            className="w-full accent-[#1C6BCF]"
          />
        </div>

        <Field
          label="Trust Badge Text"
          value={h.badgeText}
          onChange={(badgeText) => set({ badgeText })}
        />
        <Field
          label="Hero Heading (H1)"
          value={h.heading}
          onChange={(heading) => set({ heading })}
        />
        <Field
          label="Hero Paragraph"
          value={h.paragraph}
          rows={2}
          onChange={(paragraph) => set({ paragraph })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          <Field
            label="Tab 1 Label"
            value={h.tabResidentialLabel}
            onChange={(tabResidentialLabel) => set({ tabResidentialLabel })}
          />
          <Field
            label="Tab 2 Label"
            value={h.tabCommercialLabel}
            onChange={(tabCommercialLabel) => set({ tabCommercialLabel })}
          />
          <Field
            label="First Name Label"
            value={h.firstNameLabel}
            onChange={(firstNameLabel) => set({ firstNameLabel })}
          />
          <Field
            label="First Name Placeholder"
            value={h.firstNamePlaceholder}
            onChange={(firstNamePlaceholder) => set({ firstNamePlaceholder })}
          />
          <Field
            label="Last Name Label"
            value={h.lastNameLabel}
            onChange={(lastNameLabel) => set({ lastNameLabel })}
          />
          <Field
            label="Last Name Placeholder"
            value={h.lastNamePlaceholder}
            onChange={(lastNamePlaceholder) => set({ lastNamePlaceholder })}
          />
          <Field
            label="Email Label"
            value={h.emailLabel}
            onChange={(emailLabel) => set({ emailLabel })}
          />
          <Field
            label="Email Placeholder"
            value={h.emailPlaceholder}
            onChange={(emailPlaceholder) => set({ emailPlaceholder })}
          />
          <Field
            label="Service Label"
            value={h.serviceLabel}
            onChange={(serviceLabel) => set({ serviceLabel })}
          />
          <Field
            label="Service Placeholder"
            value={h.servicePlaceholder}
            onChange={(servicePlaceholder) => set({ servicePlaceholder })}
          />
        </div>

        <Field
          label="Submit Button Label"
          value={h.submitLabel}
          onChange={(submitLabel) => set({ submitLabel })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label="Success Heading (supports {firstName})"
            value={h.successHeading}
            onChange={(successHeading) => set({ successHeading })}
          />
          <Field
            label="Success Reset Button"
            value={h.successResetLabel}
            onChange={(successResetLabel) => set({ successResetLabel })}
          />
        </div>
        <Field
          label="Success Message"
          value={h.successBody}
          onChange={(successBody) => set({ successBody })}
        />
        <Field
          label="Error Banner Text"
          value={h.errorBannerText}
          onChange={(errorBannerText) => set({ errorBannerText })}
        />
      </div>
    );
  }

  if (sectionKey === "navigation") {
    const n = sections.navigation;
    const set = (patch: Partial<typeof n>) =>
      onChange("navigation", { ...n, ...patch });
    return (
      <div className="space-y-4">
        <Field
          label="Header CTA Button Label"
          value={n.ctaLabel}
          onChange={(ctaLabel) => set({ ctaLabel })}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Navigation Links</span>
            <button
              type="button"
              onClick={() =>
                set({
                  links: [
                    ...n.links,
                    { id: `nav-${Date.now()}`, label: "New Link", href: "/#home" },
                  ],
                })
              }
              className="text-xs font-bold text-[#1C6BCF] cursor-pointer"
            >
              + Add link
            </button>
          </div>
          {n.links.map((link, idx) => (
            <div key={link.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...n.links];
                  next[idx] = { ...link, label: e.target.value };
                  set({ links: next });
                }}
                className="col-span-5 h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => {
                  const next = [...n.links];
                  next[idx] = { ...link, href: e.target.value };
                  set({ links: next });
                }}
                className="col-span-5 h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  set({ links: n.links.filter((_, i) => i !== idx) })
                }
                className="col-span-2 text-xs font-bold text-[#E5484D] cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sectionKey === "choose_us") {
    const c = sections.choose_us;
    const set = (patch: Partial<typeof c>) =>
      onChange("choose_us", { ...c, ...patch });
    return (
      <div className="space-y-4">
        <Field
          label="Heading"
          value={c.heading}
          onChange={(heading) => set({ heading })}
        />
        <Field
          label="Paragraph"
          value={c.paragraph}
          rows={3}
          onChange={(paragraph) => set({ paragraph })}
        />
        <div className="space-y-2">
          <span className="block text-xs font-bold">Checklist Items</span>
          {c.checklist.map((item, idx) => (
            <input
              key={idx}
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...c.checklist];
                next[idx] = e.target.value;
                set({ checklist: next });
              }}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-sm"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Button Label"
            value={c.buttonLabel}
            onChange={(buttonLabel) => set({ buttonLabel })}
          />
          <Field
            label="Button Link"
            value={c.buttonHref}
            onChange={(buttonHref) => set({ buttonHref })}
          />
        </div>
        <MediaPickerField
          label="Expertise Photo"
          value={c.photo}
          altValue={c.photoAlt}
          focalValue={c.photoFocalPoint}
          onChangeUrl={(photo) => set({ photo })}
          onChangeAlt={(photoAlt) => set({ photoAlt })}
          onChangeFocal={(photoFocalPoint) => set({ photoFocalPoint })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold">Stat Card 1</span>
            <Field
              label="Numeric Value"
              type="number"
              value={String(c.stat1.numericValue)}
              onChange={(v) =>
                set({
                  stat1: {
                    ...c.stat1,
                    numericValue: Number(v) || 0,
                    value: `${v}${c.stat1.suffix}`,
                  },
                })
              }
            />
            <Field
              label="Suffix"
              value={c.stat1.suffix}
              onChange={(suffix) =>
                set({
                  stat1: {
                    ...c.stat1,
                    suffix,
                    value: `${c.stat1.numericValue}${suffix}`,
                  },
                })
              }
            />
            <Field
              label="Label"
              value={c.stat1.label}
              onChange={(label) => set({ stat1: { ...c.stat1, label } })}
            />
          </div>
          <div className="p-3 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs font-bold">Stat Card 2</span>
            <Field
              label="Numeric Value"
              type="number"
              value={String(c.stat2.numericValue)}
              onChange={(v) =>
                set({
                  stat2: {
                    ...c.stat2,
                    numericValue: Number(v) || 0,
                    value: `${v}${c.stat2.suffix}`,
                  },
                })
              }
            />
            <Field
              label="Suffix"
              value={c.stat2.suffix}
              onChange={(suffix) =>
                set({
                  stat2: {
                    ...c.stat2,
                    suffix,
                    value: `${c.stat2.numericValue}${suffix}`,
                  },
                })
              }
            />
            <Field
              label="Label"
              value={c.stat2.label}
              onChange={(label) => set({ stat2: { ...c.stat2, label } })}
            />
          </div>
        </div>
      </div>
    );
  }

  if (sectionKey === "services_section") {
    const s = sections.services_section;
    return (
      <div className="space-y-4">
        <Field
          label="Section Heading"
          value={s.heading}
          onChange={(heading) => onChange("services_section", { ...s, heading })}
        />
        <Field
          label="Section Paragraph"
          value={s.paragraph}
          rows={3}
          onChange={(paragraph) =>
            onChange("services_section", { ...s, paragraph })
          }
        />
      </div>
    );
  }

  if (sectionKey === "testimonials_section") {
    const t = sections.testimonials_section;
    return (
      <div className="space-y-4">
        <Field
          label="Eyebrow"
          value={t.eyebrow}
          onChange={(eyebrow) =>
            onChange("testimonials_section", { ...t, eyebrow })
          }
        />
        <Field
          label="Heading"
          value={t.heading}
          onChange={(heading) =>
            onChange("testimonials_section", { ...t, heading })
          }
        />
        <Field
          label="Subtitle"
          value={t.subtitle}
          rows={2}
          onChange={(subtitle) =>
            onChange("testimonials_section", { ...t, subtitle })
          }
        />
        <Field
          label="Marquee Loop Duration (seconds)"
          type="number"
          value={String(t.marqueeSpeedSeconds)}
          onChange={(v) =>
            onChange("testimonials_section", {
              ...t,
              marqueeSpeedSeconds: Math.max(20, Number(v) || 110),
            })
          }
        />
      </div>
    );
  }

  if (sectionKey === "cta") {
    const c = sections.cta;
    const set = (patch: Partial<typeof c>) => onChange("cta", { ...c, ...patch });
    return (
      <div className="space-y-4">
        <MediaPickerField
          label="CTA Background Photo"
          value={c.backgroundPhoto}
          altValue={c.backgroundPhotoAlt}
          onChangeUrl={(backgroundPhoto) => set({ backgroundPhoto })}
          onChangeAlt={(backgroundPhotoAlt) => set({ backgroundPhotoAlt })}
        />
        <MediaPickerField
          label="CTA Cut-out Figure PNG"
          value={c.cutoutFigure}
          altValue={c.cutoutFigureAlt}
          onChangeUrl={(cutoutFigure) => set({ cutoutFigure })}
          onChangeAlt={(cutoutFigureAlt) => set({ cutoutFigureAlt })}
        />
        <div>
          <label className="block text-xs font-bold mb-1">
            Blue Overlay Opacity ({c.overlayOpacity}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={c.overlayOpacity}
            onChange={(e) => set({ overlayOpacity: Number(e.target.value) })}
            className="w-full accent-[#1C6BCF]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label="Heading Line 1"
            value={c.headingLine1}
            onChange={(headingLine1) => set({ headingLine1 })}
          />
          <Field
            label="Heading Line 2"
            value={c.headingLine2}
            onChange={(headingLine2) => set({ headingLine2 })}
          />
        </div>
        <Field
          label="Paragraph"
          value={c.paragraph}
          rows={2}
          onChange={(paragraph) => set({ paragraph })}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field
            label="Call Card Label"
            value={c.callLabel}
            onChange={(callLabel) => set({ callLabel })}
          />
          <Field
            label="Quote Button Label"
            value={c.secondaryButtonLabel}
            onChange={(secondaryButtonLabel) => set({ secondaryButtonLabel })}
          />
          <Field
            label="Quote Button Link"
            value={c.secondaryButtonHref}
            onChange={(secondaryButtonHref) => set({ secondaryButtonHref })}
          />
        </div>
      </div>
    );
  }

  if (sectionKey === "faq_section") {
    const f = sections.faq_section;
    return (
      <div className="space-y-4">
        <Field
          label="Heading"
          value={f.heading}
          onChange={(heading) => onChange("faq_section", { ...f, heading })}
        />
        <Field
          label="Paragraph"
          value={f.paragraph}
          rows={2}
          onChange={(paragraph) => onChange("faq_section", { ...f, paragraph })}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Button Label"
            value={f.buttonLabel}
            onChange={(buttonLabel) =>
              onChange("faq_section", { ...f, buttonLabel })
            }
          />
          <Field
            label="Button Link"
            value={f.buttonHref}
            onChange={(buttonHref) =>
              onChange("faq_section", { ...f, buttonHref })
            }
          />
        </div>
      </div>
    );
  }

  if (sectionKey === "blog_section") {
    const b = sections.blog_section;
    return (
      <div className="space-y-4">
        <Field
          label="Eyebrow"
          value={b.eyebrow}
          onChange={(eyebrow) => onChange("blog_section", { ...b, eyebrow })}
        />
        <Field
          label="Heading"
          value={b.heading}
          onChange={(heading) => onChange("blog_section", { ...b, heading })}
        />
        <Field
          label="Number of posts on homepage"
          type="number"
          value={String(b.postsToShow)}
          onChange={(v) =>
            onChange("blog_section", {
              ...b,
              postsToShow: Math.max(1, Number(v) || 3),
            })
          }
        />
      </div>
    );
  }

  if (sectionKey === "footer") {
    const f = sections.footer;
    return (
      <div className="space-y-4">
        <Field
          label="Brand Blurb"
          value={f.blurb}
          rows={2}
          onChange={(blurb) => onChange("footer", { ...f, blurb })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label="Services Column Heading"
            value={f.servicesHeading}
            onChange={(servicesHeading) =>
              onChange("footer", { ...f, servicesHeading })
            }
          />
          <Field
            label="Contact Heading"
            value={f.contactHeading}
            onChange={(contactHeading) =>
              onChange("footer", { ...f, contactHeading })
            }
          />
          <Field
            label="Copyright Text (supports {year})"
            value={f.copyrightText}
            onChange={(copyrightText) =>
              onChange("footer", { ...f, copyrightText })
            }
          />
          <Field
            label="Privacy Link Label"
            value={f.privacyLabel}
            onChange={(privacyLabel) =>
              onChange("footer", { ...f, privacyLabel })
            }
          />
        </div>
      </div>
    );
  }

  if (sectionKey === "privacy_policy") {
    const p = sections.privacy_policy;
    return (
      <div className="space-y-4">
        <Field
          label="Page Title"
          value={p.title}
          onChange={(title) => onChange("privacy_policy", { ...p, title })}
        />
        <Field
          label="Last Updated Label"
          value={p.lastUpdated}
          onChange={(lastUpdated) =>
            onChange("privacy_policy", { ...p, lastUpdated })
          }
        />
        <Field
          label="Body (HTML)"
          value={p.body}
          rows={14}
          onChange={(body) => onChange("privacy_policy", { ...p, body })}
        />
      </div>
    );
  }

  // site_settings
  const s = sections.site_settings;
  const set = (patch: Partial<typeof s>) =>
    onChange("site_settings", { ...s, ...patch });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field
          label="Business Name"
          value={s.businessName}
          onChange={(businessName) => set({ businessName })}
        />
        <Field
          label="Notification Email (receives quotes)"
          type="email"
          value={s.notificationEmail}
          onChange={(notificationEmail) => set({ notificationEmail })}
        />
        <Field
          label="Phone Display"
          value={s.phoneDisplay}
          onChange={(phoneDisplay) => set({ phoneDisplay })}
        />
        <Field
          label="Phone Tel Link (digits/+)"
          value={s.phoneTel}
          onChange={(phoneTel) => set({ phoneTel })}
        />
        <Field
          label="Public Email"
          type="email"
          value={s.email}
          onChange={(email) => set({ email })}
        />
        <Field
          label="Address"
          value={s.address}
          onChange={(address) => set({ address })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold mb-1">Primary Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={s.primaryColor}
              onChange={(e) => set({ primaryColor: e.target.value })}
              className="w-12 h-10 rounded border border-slate-200 cursor-pointer"
            />
            <input
              type="text"
              value={s.primaryColor}
              onChange={(e) => set({ primaryColor: e.target.value })}
              className="flex-1 h-10 px-3 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Font Family</label>
          <select
            value={s.fontFamily}
            onChange={(e) =>
              set({ fontFamily: e.target.value as FontFamilyOption })
            }
            className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white"
          >
            <option value="Google Sans Flex">Google Sans Flex</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
            <option value="Inter">Inter</option>
            <option value="DM Sans">DM Sans</option>
          </select>
        </div>
      </div>

      <MediaPickerField
        label="Custom Logo Image (optional — leave blank to use water-drop mark)"
        value={s.logoUrl}
        onChangeUrl={(logoUrl) => set({ logoUrl })}
      />

      <Field
        label="Trustpilot URL"
        value={s.trustpilotUrl}
        onChange={(trustpilotUrl) => set({ trustpilotUrl })}
      />
      <Field
        label="Trustpilot Badge Text"
        value={s.trustpilotText}
        onChange={(trustpilotText) => set({ trustpilotText })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
        <Field
          label="SEO Default Title"
          value={s.seoTitle}
          onChange={(seoTitle) => set({ seoTitle })}
        />
        <Field
          label="SEO Default Description"
          value={s.seoDescription}
          onChange={(seoDescription) => set({ seoDescription })}
        />
      </div>
      <MediaPickerField
        label="Default OG Image"
        value={s.ogImage}
        onChangeUrl={(ogImage) => set({ ogImage })}
      />

      <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50">
        <label className="flex items-center gap-2 text-sm font-bold text-[#002454]">
          <input
            type="checkbox"
            checked={s.sendCustomerConfirmation}
            onChange={(e) =>
              set({ sendCustomerConfirmation: e.target.checked })
            }
          />
          Send automatic confirmation email to customers
        </label>
        <Field
          label="Confirmation Email Subject"
          value={s.customerConfirmationSubject}
          onChange={(customerConfirmationSubject) =>
            set({ customerConfirmationSubject })
          }
        />
        <Field
          label="Confirmation Email Body"
          value={s.customerConfirmationBody}
          rows={2}
          onChange={(customerConfirmationBody) =>
            set({ customerConfirmationBody })
          }
        />
        <label className="flex items-center gap-2 text-sm font-bold text-[#002454]">
          <input
            type="checkbox"
            checked={s.turnstileEnabled}
            onChange={(e) => set({ turnstileEnabled: e.target.checked })}
          />
          Enable Cloudflare Turnstile verification on Quote Form
        </label>
      </div>
    </div>
  );
}
