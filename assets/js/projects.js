/*
  All projects live here. The homepage renders "Selected work" (featured: true, in this order)
  and the "More work" grid (featured: false) from this list.
  platformTag: custom-app | shopify | wordpress | ai
  previewImage: a tall full-page WebP screenshot, 1200px wide (it auto-scrolls inside the window frame).
  mobileImage / mobileHeight: optional 390px full-page screenshot for the phone mockup (npm run capture makes it).
  previewHeight: that image's real pixel height (stops layout shift). Optional, defaults to 3000.
*/
window.PROJECTS = [
  {
    id: 'inseason',
    name: 'InSeason',
    type: 'Custom web app',
    platformTag: 'custom-app',
    blurb: 'A multi-vendor fashion marketplace with seller dashboards, admin tools and Stripe checkout.',
    tags: ['Node.js', 'Supabase', 'Stripe', 'Cloudflare'],
    liveUrl: 'https://portfolio-marketplace-frontend.kingharrison1999.workers.dev',
    caseStudyUrl: 'case-studies/inseason.html',
    previewImage: 'assets/previews/p1-full.webp',
    previewHeight: 4883,
    mobileImage: 'assets/previews/p1-mobile.webp',
    mobileHeight: 7141,
    featured: true
  },
  {
    id: 'dripster',
    name: 'Dripster Coffee Co.',
    type: 'Shopify',
    platformTag: 'shopify',
    blurb: 'A custom Shopify store for a Bristol coffee roaster, designed in Figma and built on Dawn.',
    tags: ['Shopify', 'Liquid', 'Figma'],
    liveUrl: 'https://progress-coffee.myshopify.com',
    caseStudyUrl: 'case-studies/dripster.html',
    previewImage: 'assets/previews/p2-full.webp',
    previewHeight: 4439,
    mobileImage: 'assets/previews/p2-mobile.webp',
    mobileHeight: 7512,
    featured: true,
    note: 'Password: dripster'
  },
  {
    id: 'affinity-talent',
    name: 'Affinity Talent',
    type: 'WordPress + AI',
    platformTag: 'wordpress',
    blurb: 'A London recruitment agency site with a filterable job board and an AI chatbot that matches candidates to roles.',
    tags: ['WordPress', 'ACF', 'Workers AI'],
    liveUrl: 'https://affinity-talent.pages.dev',
    caseStudyUrl: 'case-studies/affinity-talent.html',
    previewImage: 'assets/previews/p3-full.webp',
    previewHeight: 2802,
    mobileImage: 'assets/previews/p3-mobile.webp',
    mobileHeight: 5584,
    featured: true
  }
];
