// @ts-check
// Single source of truth for Pharosline pricing. Edit numbers here only —
// cards, discount badges and the offer numbers are all derived from this file.
// After a change: update form.config.js + the Google Form option text (tools/update-form-options.gs), then run tools/prerender.py.
import { t } from './i18n.js';

/**
 * @typedef {Object} Package
 * @property {string} id
 * @property {string} name
 * @property {string} nameAr
 * @property {number} [before]  Regular price in EGP (websites only — the new services were never sold at another price)
 * @property {number} after     Our price in EGP
 * @property {boolean} [from]   Price is a starting point ("from 80,000")
 * @property {Market} [market]  What Egyptian companies advertise for the same thing (research, Nov 2026)
 * @property {boolean} [popular]
 * @property {string[]} features
 * @property {string[]} featuresAr
 *
 * @typedef {Object} Market
 * @property {number} min
 * @property {number} [max]      Omitted = "min and up"
 * @property {boolean} [monthly] The market charges this per month
 *
 * @typedef {Object} Service
 * @property {'websites'|'apps'|'erp'|'ai'} id
 * @property {string} label
 * @property {string} labelAr
 * @property {string} planLabel
 * @property {string} [note]           Footer note under the grid
 * @property {string} [noteAr]
 * @property {string[]} [costs]        What the client pays to third parties, on top of our price
 * @property {string[]} [costsAr]
 * @property {Package[]} packages
 */

export const CURRENCY = 'EGP';
export const WHATSAPP_NUMBER = '201017300040';

/** Every package includes this many months of technical support after launch. */
export const SUPPORT_MONTHS = 6;

/** @type {Service[]} */
export const SERVICES = [
  {
    id: 'websites', label: 'Websites', labelAr: 'المواقع', planLabel: 'Websites',
    note: 'The final scope and timeline are agreed with you in writing before work begins.',
    noteAr: 'نعتمد معك نطاق العمل والجدول الزمني بشكل نهائي قبل بدء التنفيذ.',
    packages: [
      { id: 'landing', name: 'Landing Page', nameAr: 'صفحة هبوط', before: 5000, after: 4000,
        features: ['one high-converting page', 'responsive design', 'animated UI', 'WhatsApp / contact button', 'basic SEO setup', '6 months of technical support'],
        featuresAr: ['صفحة واحدة مصممة لتحقيق أعلى معدل تحويل', 'تصميم متجاوب مع جميع الشاشات', 'واجهة تفاعلية بحركة احترافية', 'زر واتساب ووسائل تواصل', 'تهيئة أساسية لمحركات البحث (SEO)', 'دعم فني لمدة 6 أشهر'] },
      { id: 'business', name: 'Business Website (5 pages)', nameAr: 'موقع شركة (5 صفحات)', before: 9000, after: 7000, popular: true,
        features: ['up to 5 pages', 'responsive design', 'animated UI', 'contact form', 'SEO setup', 'project planning phase before build', '6 months of technical support'],
        featuresAr: ['حتى 5 صفحات', 'تصميم متجاوب مع جميع الشاشات', 'واجهة تفاعلية بحركة احترافية', 'نموذج تواصل', 'تهيئة لمحركات البحث (SEO)', 'مرحلة تخطيط للمشروع قبل التنفيذ', 'دعم فني لمدة 6 أشهر'] },
      { id: 'ecommerce', name: 'E-commerce Store', nameAr: 'متجر إلكتروني', before: 20000, after: 16000,
        features: ['product catalog + cart + checkout flow', 'responsive design', 'animated UI', 'SEO setup', 'project planning phase before build', 'handover walkthrough', '6 months of technical support'],
        featuresAr: ['كتالوج منتجات + سلة مشتريات + إتمام الطلب', 'تصميم متجاوب مع جميع الشاشات', 'واجهة تفاعلية بحركة احترافية', 'تهيئة لمحركات البحث (SEO)', 'مرحلة تخطيط للمشروع قبل التنفيذ', 'شرح تفصيلي للمتجر عند التسليم', 'دعم فني لمدة 6 أشهر'] },
    ],
  },
  {
    id: 'apps', label: 'Mobile apps', labelAr: 'تطبيقات الموبايل', planLabel: 'Mobile apps',
    note: 'One app for Android and iPhone. The final scope and timeline are agreed with you in writing before work begins.',
    noteAr: 'تطبيق واحد يعمل على أندرويد وآيفون. نعتمد معك نطاق العمل والجدول الزمني بشكل نهائي قبل بدء التنفيذ.',
    costs: ['Apple Developer account: $99 per year (to publish on the App Store)',
      'Google Play account: $25, paid once',
      'Server and database for the app, paid monthly by usage',
      'Paid outside services if the app uses them (SMS, maps, payment gateway fees)'],
    costsAr: ['حساب Apple Developer: ‏99 دولارًا سنويًا (للنشر على App Store)',
      'حساب Google Play: ‏25 دولارًا تُدفع مرة واحدة',
      'سيرفر وقاعدة بيانات للتطبيق، يُدفع شهريًا حسب الاستخدام',
      'الخدمات الخارجية المدفوعة إن وُجدت (رسائل SMS، الخرائط، رسوم بوابة الدفع)'],
    packages: [
      { id: 'app-starter', name: 'Starter App', nameAr: 'تطبيق أساسي', after: 18000, market: { min: 30000, max: 80000 },
        features: ['Android + iPhone', 'up to 8 screens', 'custom interface design', 'simple admin dashboard', 'publishing on Google Play and the App Store'],
        featuresAr: ['يعمل على أندرويد وآيفون', 'حتى 8 شاشات', 'تصميم واجهة خاص بعلامتك', 'لوحة تحكم بسيطة', 'نشر التطبيق على Google Play وعلى App Store'] },
      { id: 'app-business', name: 'Business App', nameAr: 'تطبيق أعمال', after: 40000, market: { min: 50000, max: 100000 }, popular: true,
        features: ['Android + iPhone', 'user accounts and login', 'push notifications', 'online payments', 'admin dashboard', 'publishing on both stores'],
        featuresAr: ['يعمل على أندرويد وآيفون', 'حسابات مستخدمين وتسجيل دخول', 'إشعارات فورية', 'دفع إلكتروني', 'لوحة تحكم', 'النشر على المتجرين'] },
      { id: 'app-store', name: 'E-commerce / Delivery App', nameAr: 'تطبيق متجر أو توصيل', after: 80000, market: { min: 150000 },
        features: ['Android + iPhone', 'product catalog, cart and checkout', 'order tracking', 'driver or merchant app', 'online payments', 'admin dashboard'],
        featuresAr: ['يعمل على أندرويد وآيفون', 'كتالوج منتجات وسلة مشتريات وإتمام الطلب', 'تتبع الطلبات', 'تطبيق للمندوب أو التاجر', 'دفع إلكتروني', 'لوحة تحكم'] },
    ],
  },
  {
    id: 'erp', label: 'Custom systems & ERP', labelAr: 'أنظمة مخصصة وERP', planLabel: 'ERP systems',
    note: 'The final scope, modules and timeline are agreed with you in writing before work begins.',
    noteAr: 'نعتمد معك نطاق العمل والوحدات والجدول الزمني بشكل نهائي قبل بدء التنفيذ.',
    costs: ['Hosting the system on a server, paid monthly'],
    costsAr: ['استضافة النظام على سيرفر، تُدفع شهريًا'],
    packages: [
      { id: 'erp-module', name: 'Single-module System', nameAr: 'نظام بوحدة واحدة', after: 12000, market: { min: 10000, max: 25000 },
        features: ['one module: inventory, sales and invoices, or HR', 'user roles and permissions', 'reports with Excel export', 'Arabic and English', 'training for your team'],
        featuresAr: ['وحدة واحدة: المخزون، أو المبيعات والفواتير، أو الموارد البشرية', 'صلاحيات للمستخدمين', 'تقارير مع تصدير إلى Excel', 'باللغتين العربية والإنجليزية', 'تدريب فريقك على النظام'] },
      { id: 'erp-full', name: 'Integrated ERP', nameAr: 'نظام ERP متكامل', after: 35000, market: { min: 50000, max: 180000 }, popular: true,
        features: ['sales, purchasing, inventory and accounting', 'up to 10 users', 'user roles and permissions', 'dashboards and reports', 'moving your data in from Excel', 'training for your team'],
        featuresAr: ['المبيعات والمشتريات والمخزون والحسابات', 'حتى 10 مستخدمين', 'صلاحيات للمستخدمين', 'لوحات متابعة وتقارير', 'نقل بياناتك من Excel', 'تدريب فريقك على النظام'] },
      { id: 'erp-advanced', name: 'Advanced ERP', nameAr: 'نظام ERP متقدم', after: 80000, from: true, market: { min: 250000 },
        features: ['multiple branches', 'approval workflows', 'connection to your other systems', 'custom reports', 'final price after a technical study of your needs'],
        featuresAr: ['إدارة عدة فروع', 'دورات موافقات', 'ربط مع أنظمتك الأخرى', 'تقارير مخصصة', 'السعر النهائي بعد دراسة فنية لاحتياجاتك'] },
    ],
  },
  {
    id: 'ai', label: 'AI automation', labelAr: 'الأتمتة بالذكاء الاصطناعي', planLabel: 'AI automation',
    note: 'Paid once — no monthly fee to us. The final scope is agreed with you in writing before work begins.',
    noteAr: 'تُدفع مرة واحدة، دون اشتراك شهري لنا. نعتمد معك نطاق العمل بشكل نهائي قبل بدء التنفيذ.',
    costs: ['WhatsApp Business messages, charged by Meta per message type (marketing messages about 1–3 EGP each)',
      'AI model usage (such as ChatGPT or Claude), paid by consumption',
      'A server to run the automations, paid monthly if needed'],
    costsAr: ['رسائل واتساب للأعمال، تحتسبها Meta حسب نوع الرسالة (الرسالة التسويقية نحو 1–3 جنيه)',
      'استهلاك نموذج الذكاء الاصطناعي (مثل ChatGPT أو Claude) حسب الاستخدام',
      'سيرفر لتشغيل الأتمتة، يُدفع شهريًا عند الحاجة'],
    packages: [
      { id: 'ai-chatbot', name: 'AI WhatsApp Chatbot', nameAr: 'شات بوت واتساب بالذكاء الاصطناعي', after: 5000, market: { min: 4000, monthly: true },
        features: ['replies in Arabic and English', 'answers questions from your business information', 'records orders and leads in a sheet or CRM', 'hands the chat to your team when needed'],
        featuresAr: ['يرد بالعربية والإنجليزية', 'يجيب عن الأسئلة من معلومات نشاطك', 'يسجل الطلبات والعملاء في شيت أو CRM', 'يحوّل المحادثة لفريقك عند الحاجة'] },
      { id: 'ai-workflow', name: 'Workflow Automation', nameAr: 'أتمتة سير العمل', after: 8000, popular: true,
        features: ['up to 3 automated workflows', 'e.g. new lead → sheet → WhatsApp message', 'connects your tools (Sheets, CRM, email, WhatsApp)', 'alerts when something fails'],
        featuresAr: ['حتى 3 مسارات عمل آلية', 'مثال: عميل جديد ← شيت ← رسالة واتساب', 'ربط أدواتك (Sheets، CRM، البريد، واتساب)', 'تنبيه عند حدوث أي خطأ'] },
      { id: 'ai-agent', name: 'Integrated AI Agent', nameAr: 'AI Agent متكامل', after: 18000,
        features: ['AI agent connected to your CRM or ERP', 'bookings, orders and follow-ups', 'several channels: WhatsApp, Messenger, your website', 'conversation reports'],
        featuresAr: ['وكيل ذكاء اصطناعي مرتبط بـ CRM أو ERP', 'حجوزات وطلبات ومتابعات', 'أكثر من قناة: واتساب، ماسنجر، موقعك', 'تقارير عن المحادثات'] },
    ],
  },
];

export const WEBSITES = SERVICES[0];

/** The service a package belongs to. @param {string} packageId */
export const serviceOf = packageId => SERVICES.find(s => s.packages.some(p => p.id === packageId));

/** @param {Package} p */
export const discountPct = p => Math.round((p.before - p.after) / p.before * 100);

/** @param {number} n */
export const formatPrice = n => t(`${Math.round(n).toLocaleString('en-US')} ${CURRENCY}`, `${Math.round(n).toLocaleString('en-US')} جنيه`);

/** Headline numbers for the offer banners */
export const OFFER = {
  pct: Math.max(...WEBSITES.packages.map(discountPct)),
  from: Math.min(...WEBSITES.packages.map(p => p.after)),
  save: Math.max(...WEBSITES.packages.map(p => p.before - p.after)),
};
