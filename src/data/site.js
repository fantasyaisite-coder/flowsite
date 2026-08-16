// Content model for the Flow marketing site.
// Mirrors the copy and structure of the original flowcreatorai.site build.

export const brand = {
  name: 'Flow',
  tagline: 'Where the next wave of storytelling happens',
  description: 'Managed access to AI video generation.',
  resellerUrl: 'https://wa.me/8801000000000',
  youtube: 'https://www.youtube.com/',
  telegram: 'https://t.me/',
  facebook: 'https://facebook.com/',
  email: 'support@flowcreatorai.site',
};

export const nav = [
  { label: 'Models', href: '#models' },
  { label: 'Features', href: '#features' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export const showcase = [
  {
    id: 'qBdrBQySCxc',
    title: 'How To Use Flow In PC/Leptop tutorial',
  },
  {
    id: 'sbuHwKUHgr0',
    title: 'Credit Problem & Flow Login Problem solution tutorial',
  },
];

export const stats = [
  { value: 12, suffix: 'K+', label: 'Active creators' },
  { value: 4, suffix: 'M+', label: 'Generations completed' },
  { value: 99.9, suffix: '%', label: 'Platform uptime', decimals: 1 },
  { value: 2, suffix: 'min', label: 'Avg. generation time' },
];

export const marqueeItems = [
  'Veo 3.1',
  'Imagen 4',
  'Nano Banana',
  'Nano Banana 2 Pro',
  'Google Flow',
];

export const models = [
  {
    name: 'Veo 3.1',
    description: 'State-of-the-art video generation with unprecedented quality and control',
    tag: 'Video',
    accent: 'from-flow-violet/70 to-flow-indigo/40',
  },
  {
    name: 'Imagen 4',
    description: 'Photorealistic image synthesis with incredible detail and accuracy',
    tag: 'Image',
    accent: 'from-flow-cyan/60 to-flow-indigo/40',
  },
  {
    name: 'Nano Banana',
    description: 'Fast, creative image generation for rapid iteration and experimentation',
    tag: 'Image',
    accent: 'from-flow-amber/60 to-flow-pink/40',
  },
  {
    name: 'Nano Banana 2 Pro',
    description: 'Enhanced generation with higher fidelity, better coherence and premium quality',
    tag: 'Image · Pro',
    accent: 'from-flow-pink/60 to-flow-violet/40',
  },
];

export const features = [
  {
    icon: 'Video',
    title: 'AI Video Generation',
    description:
      "Generate cinematic, high-quality videos up to 8 seconds long using Google's Veo 3.1 — the world's most advanced video model.",
  },
  {
    icon: 'Image',
    title: 'Stunning Image Creation',
    description:
      'Create photorealistic or artistic images with Imagen 4 and Nano Banana models — from portraits to abstract art, at any resolution.',
  },
  {
    icon: 'Coins',
    title: 'Credits-Based Pricing',
    description:
      'Pay only for what you use. Each plan comes with generous credit allocations — no hidden fees, no per-generation surprises.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Secure & Private',
    description:
      'Your generations and account data are fully secured. We never share your content — your creative work stays yours, always.',
  },
  {
    icon: 'Chrome',
    title: 'Chrome Extension',
    description:
      'Install our lightweight browser extension for one-click access to Google Flow with your credentials auto-managed and secured.',
  },
  {
    icon: 'Headphones',
    title: 'Priority Support',
    description:
      'Get help when you need it. Ultra and Unlimited members enjoy private support with faster response times, always.',
  },
];

export const testimonials = [
  {
    quote:
      'This completely changed my workflow. I went from spending hours on content to generating cinematic videos in minutes. The Veo 3.1 quality is insane.',
    initials: 'AR',
    name: 'Ahmed Rahman',
    plan: 'Ultra Plan',
  },
  {
    quote:
      "The extension makes it so seamless. One click and I'm in Google Flow with my session ready. The image quality from Imagen 4 is breathtaking.",
    initials: 'SM',
    name: 'Sabrina M.',
    plan: 'Unlimited Plan',
  },
  {
    quote:
      'Best investment for my YouTube channel. I create all my thumbnails and B-roll AI videos through Flow. The Pro plan gives me more than enough credits each month.',
    initials: 'TK',
    name: 'Tanvir Khan',
    plan: 'Pro Plan',
  },
  {
    quote:
      'Support is incredibly responsive. Had a question about my credits at 2am and got a reply in minutes. Truly premium service.',
    initials: 'LA',
    name: 'Lina A.',
    plan: 'Ultra Plan',
  },
  {
    quote:
      'I was skeptical at first, but after the first week I upgraded from Pro to Ultra. The priority speed makes a huge difference when I have tight deadlines.',
    initials: 'RS',
    name: 'Rafiq S.',
    plan: 'Ultra Plan',
  },
  {
    quote:
      'As a freelancer, this pays for itself with the first client project. The unlimited credits on the top plan is a game changer for professional work.',
    initials: 'NC',
    name: 'Nadia C.',
    plan: 'Unlimited Plan',
  },
];

export const steps = [
  {
    number: '01',
    title: 'Create Your Account',
    description: 'Sign up and choose a plan that fits your needs — Pro, Ultra, or Unlimited.',
    icon: 'UserPlus',
  },
  {
    number: '02',
    title: 'Install the Extension',
    description:
      'Load our Chrome extension, enable Developer Mode, and click "Load unpacked" with the extension folder.',
    icon: 'Puzzle',
  },
  {
    number: '03',
    title: 'Start Creating',
    description:
      'Visit Google Labs Flow, sign in through the extension, and start generating stunning AI images & videos!',
    icon: 'Sparkles',
  },
];

export const plans = [
  {
    id: 'pro',
    badge: 'PRO',
    name: 'Pro',
    price: 'Contact Your Reseller',
    credits: '25,000',
    videos: '750',
    cta: 'Get Pro — Contact Reseller',
    features: [
      '25,000 credits per month',
      '750 AI videos / month',
      'Google Flow managed access',
      '15-day satisfaction warranty',
      'Session auto-rotation every 24h',
      'Credit tracking dashboard',
      'Reseller support',
    ],
  },
  {
    id: 'ultra',
    badge: 'ULTRA',
    name: 'Ultra',
    price: 'Contact Your Reseller',
    credits: '45,000',
    videos: '1,250',
    highlight: 'Most Popular',
    featured: true,
    cta: 'Get Ultra — Contact Reseller',
    features: [
      '45,000 credits per month',
      '1,250 AI videos / month',
      'Google Flow managed access',
      'Veo 3.1 – Fast unlocked',
      'Veo 3.1 – Fast (Lower Priority) unlocked',
      'Priority session pool',
      'Full generation history',
      'Priority reseller support',
      'Early access to new features',
    ],
  },
  {
    id: 'unlimited',
    badge: 'UNLIMITED',
    name: 'Flow Unlimited',
    price: 'Contact Your Reseller',
    credits: '∞',
    videos: '∞',
    highlight: 'Best Value',
    cta: 'Get Unlimited — Contact Reseller',
    features: [
      'Unlimited credits',
      'Unlimited AI videos',
      'Veo 3.1 – Fast unlocked',
      'Priority session pool',
      'Full generation history',
      'Priority reseller support',
      'Early access to new features',
      'Dedicated account manager',
      'Custom session allocation',
    ],
  },
];

export const faqs = [
  {
    q: 'কীভাবে plan কিনবো?',
    a: 'আপনার reseller-এর সাথে যোগাযোগ করুন। Pricing সেকশনের "Contact Reseller" বাটনে ক্লিক করলেই সরাসরি WhatsApp/Telegram-এ চলে যাবেন। Reseller আপনার জন্য account তৈরি করে login credentials দিয়ে দেবে।',
  },
  {
    q: 'কীভাবে payment করতে হবে?',
    a: 'Payment সরাসরি আপনার reseller-কে করতে হবে — bKash, Nagad, Rocket অথবা ব্যাংক ট্রান্সফার। Payment confirm হওয়ার সাথে সাথেই আপনার plan activate করে দেওয়া হবে।',
  },
  {
    q: 'Credits কতদিন valid থাকে?',
    a: 'Credits প্রতি মাসে (৩০ দিন) রিসেট হয়। মাসের অব্যবহৃত credits পরের মাসে carry forward হয় না, তাই প্রতি মাসের credits সেই মাসেই ব্যবহার করার পরামর্শ দেওয়া হয়।',
  },
  {
    q: 'Pro থেকে Ultra-তে upgrade করতে পারবো?',
    a: 'হ্যাঁ, যেকোনো সময় upgrade করতে পারবেন। আপনার reseller-কে জানালেই তিনি বাকি টাকার difference নিয়ে সাথে সাথে plan upgrade করে দেবেন।',
  },
  {
    q: 'Refund policy কী?',
    a: 'Pro plan-এ ১৫ দিনের satisfaction warranty রয়েছে। যদি service-এ technical সমস্যা থাকে এবং আমরা সমাধান করতে না পারি, তাহলে আপনার reseller-এর মাধ্যমে refund প্রক্রিয়া করা হবে।',
  },
];

export const footerLinks = [
  {
    title: 'Product',
    links: [
      { label: 'AI Models', href: '#models' },
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'How it works', href: '#how-it-works' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', href: '/login' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Admin', href: '/admin' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'FAQ', href: '#faq' },
      { label: 'Contact reseller', href: '#pricing' },
      { label: 'Tutorials', href: '#showcase' },
    ],
  },
];
