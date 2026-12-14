// @ts-check
// Google Form wiring for the site's own 'Have a project in mind?' form.
// The site posts answers straight to the form's formResponse endpoint. Public IDs/URLs only — no secrets.
// Owner account: pharosline.agency@gmail.com. Form built by tools/create-form.gs.
//
// If you change a price in pricing.data.js, change the matching option text here
// AND in the Google Form (run tools/update-form-options.gs) — the form rejects any answer that isn't an exact option.

export const FORM = {
  editUrl: 'https://docs.google.com/forms/d/1fATBQqG2qfBBrVJCL8r8Cn_FfMSfjZiGZJHqSIdQu5U/edit',
  publicUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdx2oUiGl9zZskPci2pgTPkbZuhh4hpT2oxgRIxU38CeuQSuQ/viewform',
  responseUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdx2oUiGl9zZskPci2pgTPkbZuhh4hpT2oxgRIxU38CeuQSuQ/formResponse',

  /** Form page index of each service's package section (page 0 = details, 6 = idea).
   *  Nov 2026: the old Social Media / YouTube / PDF sections were renamed and reused for apps / ERP / AI,
   *  so the sheet kept its columns (G = apps, H = ERP, J = AI). Page 5 (old Ads) is unused. */
  pages: { apps: 1, erp: 2, websites: 3, ai: 4, last: 6 },
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1z1aotD1XR1kixlb9M6TVjEoRQZO7lWWVp9ws_d7HHFo/edit',

  /** entry.<id> parameters (read from the live form) */
  entries: {
    name: '2090714336',
    phone: '51694569',
    email: '673755498',
    brand: '293466123',
    service: '168417191',
    idea: '1451856679',
    package: {
      apps: '1006983919',
      erp: '1557854988',
      websites: '1773358324',
      ai: '588310269',
    },
  },

  /** Service choice text in the form, keyed by pricing.data service id */
  serviceChoice: { websites: 'Websites', apps: 'Mobile apps', erp: 'ERP systems', ai: 'AI automation' },

  /** Package choice text in the form — must match the Google Form options exactly (always English). */
  packageChoice: {
    websites: {
      consult: 'Technical consultation (not sure yet)',
      landing: 'Landing Page - 4,000 EGP (was 5,000)',
      business: 'Business Website (5 pages) - 7,000 EGP (was 9,000)',
      ecommerce: 'E-commerce Store - 16,000 EGP (was 20,000)',
    },
    apps: {
      consult: 'Technical consultation (not sure yet)',
      'app-starter': 'Starter App - 18,000 EGP',
      'app-business': 'Business App - 40,000 EGP',
      'app-store': 'E-commerce / Delivery App - 80,000 EGP',
    },
    erp: {
      consult: 'Technical consultation (not sure yet)',
      'erp-module': 'Single-module System - 12,000 EGP',
      'erp-full': 'Integrated ERP - 35,000 EGP',
      'erp-advanced': 'Advanced ERP - from 80,000 EGP',
    },
    ai: {
      consult: 'Technical consultation (not sure yet)',
      'ai-chatbot': 'AI WhatsApp Chatbot - 5,000 EGP',
      'ai-workflow': 'Workflow Automation - 8,000 EGP',
      'ai-agent': 'Integrated AI Agent - 18,000 EGP',
    },
  },

  /**
   * Set this to { websites: { packageId: 'option text the form still has' } } only if the site must go live
   * before the Google Form has the new options; the real choice then goes into the idea field.
   */
  legacyChoice: null,
};

/** Form choice text for a package. */
export function packageChoice(serviceId, packageId) {
  return FORM.packageChoice[serviceId]?.[packageId];
}

/**
 * Body for a POST to FORM.responseUrl.
 * @param {{ name: string, phone: string, email: string, brand: string, idea: string,
 *           serviceId: string, packageId: string }} d
 */
export function formBody(d) {
  const e = FORM.entries, p = new URLSearchParams();
  p.set(`entry.${e.name}`, d.name);
  p.set(`entry.${e.phone}`, d.phone);
  if (d.email) p.set(`entry.${e.email}`, d.email);
  p.set(`entry.${e.brand}`, d.brand);
  p.set(`entry.${e.service}`, FORM.serviceChoice[d.serviceId]);
  const chosen = packageChoice(d.serviceId, d.packageId) || '';
  const legacy = FORM.legacyChoice?.[d.serviceId]?.[d.packageId];
  p.set(`entry.${e.package[d.serviceId]}`, legacy || chosen);
  const idea = legacy ? `[${chosen}]${d.idea ? ' ' + d.idea : ''}` : d.idea;
  if (idea) p.set(`entry.${e.idea}`, idea);
  // the form branches by service, so tell Google which pages were "visited"
  p.set('pageHistory', `0,${FORM.pages[d.serviceId]},${FORM.pages.last}`);
  return p;
}