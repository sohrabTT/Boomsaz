import { CanvasBlock, CanvasDocument, CanvasFramework, CanvasSettings, CanvasTemplate } from '../types/canvas';

export const uid = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

export const DEFAULT_SETTINGS: CanvasSettings = {
  showPrompts: true,
  showFillOrder: true,
  showEnglishLabels: true,
  editorMode: 'bullets',
  density: 'comfortable',
  accentColor: 'blue',
};

export function createLeanBlocks(prefill?: Record<string, string[]>): CanvasBlock[] {
  const mk = (
    key: string,
    title: string,
    englishTitle: string,
    prompt: string,
    fillOrder: number,
    colStart: number,
    colSpan: number,
    rowStart: number,
    rowSpan: number,
    sampleBullets: string[]
  ): CanvasBlock => {
    const initial = prefill?.[key] ?? [];
    return {
      id: uid(),
      key,
      title,
      englishTitle,
      prompt,
      fillOrder,
      colStart,
      colSpan,
      rowStart,
      rowSpan,
      visible: true,
      items: initial.map((text) => ({ id: uid(), text, status: 'default' })),
      freeText: initial.join('\n'),
      sampleBullets,
    };
  };

  return [
    mk(
      'problem',
      'مسئله و جایگزین‌های فعلی',
      'Problem',
      '۳ مشکل اصلی مشتری چیست؟ الان چطور این مشکل را حل می‌کنند؟',
      1,
      1,
      2,
      1,
      2,
      [
        'اتلاف زمان زیاد در انجام دستی کارها و نبود یکپارچگی',
        'هزینه بالای ابزارهای فعلی یا پیچیدگی بیش از حد آن‌ها',
        'جایگزین فعلی: اکسل‌های پراکنده و پیگیری در پیام‌رسان‌ها',
      ]
    ),
    mk(
      'solution',
      'راه‌حل',
      'Solution',
      'حداقل ویژگی‌های محصول (MVP) که مستقیم مشکل را حل می‌کنند.',
      4,
      3,
      2,
      1,
      1,
      [
        'داشبورد یکپارچه با راه‌اندازی زیر ۵ دقیقه',
        'اتوماسیون گزارش‌گیری و هشدارهای هوشمند',
        'الگوهای آماده متناسب با جریان کار تیم',
      ]
    ),
    mk(
      'key_metrics',
      'معیارهای کلیدی',
      'Key Metrics',
      'اعداد کلیدی که نشان می‌دهند کسب‌وکار واقعاً رشد می‌کند.',
      8,
      3,
      2,
      2,
      1,
      [
        'نرخ فعال‌سازی کاربر در ۷ روز اول (Activation)',
        'نرخ ماندگاری ماهانه (Retention) و ریزش (Churn)',
        'تعداد تیم‌های پرداخت‌کننده فعال در ماه',
      ]
    ),
    mk(
      'uvp',
      'ارزش پیشنهادی منحصربه‌فرد',
      'Unique Value Proposition',
      'یک جمله شفاف و قانع‌کننده: چرا مشتری باید شما را انتخاب کند؟',
      3,
      5,
      2,
      1,
      2,
      [
        'مدیریت کامل فرآیند بدون نیاز به دانش فنی در ۱۰ دقیقه',
        'مفهوم سطح بالا: «تبدیل کارهای پراکنده به جریان خودکار»',
      ]
    ),
    mk(
      'unfair_advantage',
      'مزیت غیرمنصفانه',
      'Unfair Advantage',
      'چیزی که رقبا به سادگی نمی‌توانند کپی کنند یا بخرند.',
      9,
      7,
      2,
      1,
      1,
      [
        'داده‌های اختصاصی و بومی‌سازی عمیق با قوانین محلی',
        'جامعه کاربری وفادار و شبکه توزیع مستقیم با شرکا',
      ]
    ),
    mk(
      'channels',
      'کانال‌های دسترسی',
      'Channels',
      'از چه مسیرهایی به مشتریان هدف می‌رسید و محصول را می‌رسانید؟',
      5,
      7,
      2,
      2,
      1,
      [
        'بازاریابی محتوایی و سئو روی کلمات کلیدی مسئله‌محور',
        'فروش مستقیم B2B از طریق لینکدین و دموهای تخصصی',
        'معرفی دهان‌به‌دهان و برنامه همکاری در فروش',
      ]
    ),
    mk(
      'customer_segments',
      'بخش مشتریان و پذیرندگان اولیه',
      'Customer Segments',
      'مشتری ایده‌آل کیست و اولین گروهی که همین امروز خرید می‌کنند چه کسانی‌اند؟',
      2,
      9,
      2,
      1,
      2,
      [
        'استارتاپ‌ها و شرکت‌های کوچک ۱۰ تا ۵۰ نفره',
        'پذیرندگان اولیه: مدیران محصول و تیم‌های عملیات که از اکسل خسته شده‌اند',
      ]
    ),
    mk(
      'cost_structure',
      'ساختار هزینه‌ها',
      'Cost Structure',
      'هزینه‌های ثابت و متغیر: زیرساخت، تیم، جذب مشتری (CAC) و پشتیبانی.',
      7,
      1,
      5,
      3,
      1,
      [
        'زیرساخت سرور و سرویس‌های ابری ماهانه',
        'توسعه محصول و پشتیبانی فنی',
        'هزینه جذب مشتری (تبلیغات هدفمند و تولید محتوا)',
      ]
    ),
    mk(
      'revenue_streams',
      'جریان‌های درآمدی',
      'Revenue Streams',
      'مدل درآمدی، بسته‌های قیمت‌گذاری، حاشیه سود و ارزش طول عمر مشتری (LTV).',
      6,
      6,
      5,
      3,
      1,
      [
        'اشتراک ماهانه / سالانه بر اساس تعداد کاربر یا پروژه',
        'بسته سازمانی (Enterprise) با قرارداد سالانه و پشتیبانی اختصاصی',
      ]
    ),
  ];
}

export function createBMCBlocks(prefill?: Record<string, string[]>): CanvasBlock[] {
  const mk = (
    key: string,
    title: string,
    englishTitle: string,
    prompt: string,
    fillOrder: number,
    colStart: number,
    colSpan: number,
    rowStart: number,
    rowSpan: number,
    sampleBullets: string[]
  ): CanvasBlock => {
    const initial = prefill?.[key] ?? [];
    return {
      id: uid(),
      key,
      title,
      englishTitle,
      prompt,
      fillOrder,
      colStart,
      colSpan,
      rowStart,
      rowSpan,
      visible: true,
      items: initial.map((text) => ({ id: uid(), text, status: 'default' })),
      freeText: initial.join('\n'),
      sampleBullets,
    };
  };

  return [
    mk(
      'key_partners',
      'شرکای کلیدی',
      'Key Partners',
      'تأمین‌کنندگان، شرکای استراتژیک و پیمانکاران حیاتی چه کسانی هستند؟',
      8,
      1,
      2,
      1,
      2,
      [
        'تأمین‌کنندگان اصلی و شرکای لجستیکی/ارسال',
        'درگاه‌های پرداخت و سرویس‌های احراز هویت',
      ]
    ),
    mk(
      'key_activities',
      'فعالیت‌های کلیدی',
      'Key Activities',
      'مهم‌ترین کارهایی که برای ارائه ارزش باید مداوم انجام دهید.',
      6,
      3,
      2,
      1,
      1,
      [
        'توسعه و نگهداری پلتفرم و بهبود تجربه کاربری',
        'کنترل کیفیت و مدیریت زنجیره تأمین',
      ]
    ),
    mk(
      'key_resources',
      'منابع کلیدی',
      'Key Resources',
      'دارایی‌های فیزیکی، فکری، انسانی و مالی ضروری کسب‌وکار.',
      7,
      3,
      2,
      2,
      1,
      [
        'تیم فنی و محصول متخصص',
        'برند، پایگاه داده مشتریان و مالکیت فکری',
      ]
    ),
    mk(
      'value_propositions',
      'ارزش‌های پیشنهادی',
      'Value Propositions',
      'چه نیازی را برطرف می‌کنید و چه مزیتی برای هر بخش مشتری می‌سازید؟',
      2,
      5,
      2,
      1,
      2,
      [
        'صرفه‌جویی در هزینه و زمان با تضمین کیفیت',
        'دسترسی سریع، شفافیت قیمت و پشتیبانی پاسخگو',
      ]
    ),
    mk(
      'customer_relationships',
      'ارتباط با مشتریان',
      'Customer Relationships',
      'نوع رابطه با هر بخش مشتری: سلف‌سرویس، پشتیبانی اختصاصی، کامیونیتی؟',
      4,
      7,
      2,
      1,
      1,
      [
        'آنبوردینگ خودکار + پشتیبانی تیکتی و تلفنی',
        'باشگاه مشتریان و پیگیری دوره‌ای رضایت',
      ]
    ),
    mk(
      'channels',
      'کانال‌ها',
      'Channels',
      'مشتری چطور با شما آشنا می‌شود، خرید می‌کند و خدمات پس از فروش می‌گیرد؟',
      3,
      7,
      2,
      2,
      1,
      [
        'وب‌سایت و اپلیکیشن اختصاصی',
        'شبکه‌های اجتماعی، همکاری با اینفلوئنسرها و فروش مستقیم',
      ]
    ),
    mk(
      'customer_segments',
      'بخش‌های مشتریان',
      'Customer Segments',
      'برای چه گروه‌هایی ارزش خلق می‌کنید؟ مهم‌ترین مشتریان کدامند؟',
      1,
      9,
      2,
      1,
      2,
      [
        'مشتریان نهایی (B2C) در کلان‌شهرها با خرید آنلاین منظم',
        'کسب‌وکارهای کوچک و متوسط (SMB) نیازمند خرید عمده',
      ]
    ),
    mk(
      'cost_structure',
      'ساختار هزینه‌ها',
      'Cost Structure',
      'مهم‌ترین هزینه‌های مدل کسب‌وکار و منابع پرهزینه کدامند؟',
      9,
      1,
      5,
      3,
      1,
      [
        'هزینه تأمین کالا / تولید و انبارداری',
        'هزینه بازاریابی، جذب مشتری و لجستیک',
        'حقوق تیم و هزینه‌های ثابت عملیاتی',
      ]
    ),
    mk(
      'revenue_streams',
      'جریان‌های درآمدی',
      'Revenue Streams',
      'مشتریان بابت چه ارزشی و به چه روشی پول پرداخت می‌کنند؟',
      5,
      6,
      5,
      3,
      1,
      [
        'حاشیه سود فروش مستقیم محصول / خدمات',
        'کارمزد تراکنش یا حق اشتراک دوره‌ای',
      ]
    ),
  ];
}

export function createBusinessPlanBlocks(prefill?: Record<string, string[]>): CanvasBlock[] {
  const mk = (
    key: string,
    title: string,
    englishTitle: string,
    prompt: string,
    fillOrder: number,
    colSpan: number,
    sampleBullets: string[]
  ): CanvasBlock => {
    const initial = prefill?.[key] ?? [];
    return {
      id: uid(),
      key,
      title,
      englishTitle,
      prompt,
      fillOrder,
      colSpan,
      rowSpan: 1,
      visible: true,
      items: initial.map((text) => ({ id: uid(), text, status: 'default' })),
      freeText: initial.join('\n'),
      sampleBullets,
    };
  };

  return [
    mk(
      'executive_summary',
      'خلاصه اجرایی و چشم‌انداز',
      'Executive Summary',
      'ایده در دو خط چیست، چه فرصتی را هدف گرفته و هدف ۱۲ ماه آینده چیست؟',
      1,
      5,
      [
        'ارائه پلتفرم هوشمند مدیریت فرآیند برای کسب‌وکارهای خدماتی',
        'هدف سال اول: جذب ۵۰۰ مشتری فعال و رسیدن به نقطه سر‌به‌سر',
      ]
    ),
    mk(
      'market_opportunity',
      'تحلیل بازار و رقبا',
      'Market & Competition',
      'اندازه بازار هدف (TAM/SAM/SOM)، روند رشد و نقاط ضعف رقبای فعلی.',
      2,
      5,
      [
        'بازار هدف: بیش از ۱۲۰ هزار واحد صنفی و شرکت فعال در کشور',
        'ضعف رقبا: رابط کاربری قدیمی و نبود اتصال به سیستم‌های مالی روز',
      ]
    ),
    mk(
      'product_value',
      'محصول و ارزش پیشنهادی',
      'Product & Value',
      'مشخصات کلیدی محصول، نقشه راه نسخه اول (MVP) و مزیت برای کاربر.',
      3,
      5,
      [
        'نسخه اول شامل پنل مدیریت سفارش، فاکتور خودکار و گزارش سود',
        'کاهش ۷۰ درصدی خطای انسانی و صرفه‌جویی ۱۰ ساعت در هفته',
      ]
    ),
    mk(
      'revenue_pricing',
      'مدل درآمدی و قیمت‌گذاری',
      'Revenue & Pricing',
      'ساختار قیمت‌گذاری، پلن‌ها، واحد اقتصاد (Unit Economics) و حاشیه سود.',
      4,
      5,
      [
        'پلن پایه رایگان محدود + پلن حرفه‌ای ماهانه + پلن سازمانی',
        'نسبت LTV به CAC هدف‌گذاری شده: حداقل ۳ به ۱',
      ]
    ),
    mk(
      'gtm_sales',
      'استراتژی ورود به بازار و فروش',
      'Go-to-Market & Sales',
      'چطور اولین ۱۰۰ مشتری را جذب می‌کنید؟ قیف فروش و هزینه جذب.',
      5,
      5,
      [
        'کمپین معرفی با همکاری اتحادیه‌ها و شتاب‌دهنده‌های تخصصی',
        'فروش مستقیم با دوره آزمایشی ۱۴ روزه بدون نیاز به کارت بانکی',
      ]
    ),
    mk(
      'operations_team',
      'برنامه عملیاتی و تیم',
      'Operations & Team',
      'نقش‌های کلیدی تیم، شرکای اجرایی و گلوگاه‌های عملیاتی.',
      6,
      5,
      [
        'هم‌بنیان‌گذاران: محصول/فنی + رشد/فروش B2B',
        'نیاز استخدام ۶ ماه اول: کارشناس پشتیبانی و توسعه بک‌اند',
      ]
    ),
    mk(
      'risks_moat',
      'ریسک‌ها و مزیت رقابتی',
      'Risks & Moat',
      'مهم‌ترین ریسک‌های فنی، قانونی یا بازاری و برنامه کاهش ریسک.',
      7,
      5,
      [
        'ریسک: مقاومت کاربران سنتی در تغییر ابزار -> راهکار: آنبوردینگ حضوری/ویدیویی',
        'مزیت: یکپارچگی عمیق با نرم‌افزارهای حسابداری داخلی',
      ]
    ),
    mk(
      'financial_plan',
      'برنامه مالی و سرمایه موردنیاز',
      'Financial Plan & Funding',
      'برآورد هزینه ۶ تا ۱۲ ماه، نقطه سر‌به‌سر و محل مصرف سرمایه.',
      8,
      5,
      [
        'سرمایه اولیه مورد نیاز برای ۱۲ ماه عملیات و توسعه MVP',
        'تخصیص بودجه: ۵۰٪ فنی و محصول، ۳۰٪ بازاریابی و فروش، ۲۰٪ عملیات',
      ]
    ),
  ];
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: 'blank-lean',
    name: 'بوم ناب خالی (Lean Canvas)',
    description: 'ساختار استاندارد ۹ بخشی برای اعتبارسنجی سریع ایده‌های استارتاپی.',
    framework: 'lean',
    prefilled: false,
    defaultTitle: 'ایده جدید من',
    defaultSubtitle: 'بوم ناب · پیش‌نویس اولیه',
    createBlocks: () => createLeanBlocks(),
  },
  {
    id: 'blank-bmc',
    name: 'بوم مدل کسب‌وکار خالی (BMC)',
    description: 'ساختار ۹ بخشی اوستروالدر برای طراحی مدل عملیاتی و درآمدی.',
    framework: 'bmc',
    prefilled: false,
    defaultTitle: 'مدل کسب‌وکار جدید',
    defaultSubtitle: 'بوم مدل کسب‌وکار · نسخه اول',
    createBlocks: () => createBMCBlocks(),
  },
  {
    id: 'blank-bp',
    name: 'طرح کسب‌وکار جدولی (Business Plan)',
    description: 'جدول ۸ بخشی ساختاریافته برای تدوین سریع طرح توجیهی و اجرایی.',
    framework: 'business_plan',
    prefilled: false,
    defaultTitle: 'طرح کسب‌وکار جدید',
    defaultSubtitle: 'برنامه اجرایی و مالی',
    createBlocks: () => createBusinessPlanBlocks(),
  },
  {
    id: 'preset-saas',
    name: 'نمونه آماده: نرم‌افزار اشتراکی (SaaS B2B)',
    description: 'بوم ناب پرشده با مثال واقعی برای محصولات نرم‌افزاری اشتراکی.',
    framework: 'lean',
    prefilled: true,
    defaultTitle: 'پلتفرم اتوماسیون مالی تیم‌ها',
    defaultSubtitle: 'بوم ناب · SaaS B2B',
    createBlocks: () =>
      createLeanBlocks({
        problem: [
          'پراکندگی فاکتورها و تنخواه‌گردانی تیم‌ها در فایل‌های اکسل',
          'تاخیر ۲ هفته‌ای در بستن حساب‌های پایان ماه',
          'جایگزین فعلی: اکسل دستی، ارسال رسید در تلگرام و واتساپ',
        ],
        customer_segments: [
          'استارتاپ‌ها و آژانس‌های ۱۵ تا ۸۰ نفره',
          'پذیرندگان اولیه: مدیران مالی و مدیران عملیات شرکت‌های فناوری',
        ],
        uvp: [
          'بستن حساب‌های تنخواه در ۵ دقیقه به جای ۵ روز، با اتصال مستقیم به حسابداری',
          'مفهوم سطح بالا: «کارمندان خرج می‌کنند، سیستم خودش سند می‌زند»',
        ],
        solution: [
          'اپلیکیشن ثبت آنی رسید با خوانش خودکار مبلغ و تاریخ',
          'تایید دومرحله‌ای مدیران در لحظه و خروجی استاندارد نرم‌افزارهای حسابداری',
        ],
        channels: [
          'فروش مستقیم به مدیران مالی در لینکدین + دمو ۲۰ دقیقه‌ای',
          'همکاری با شرکت‌های خدمات حسابداری و مالیاتی',
        ],
        revenue_streams: [
          'اشتراک ماهانه پایه تا ۱۵ کاربر: ۱.۹ میلیون تومان',
          'پلن رشد (نامحدود): ۴.۵ میلیون تومان ماهانه (تخفیف ۲۰٪ سالانه)',
        ],
        cost_structure: [
          'تیم توسعه و پشتیبانی فنی (۳ نفر)',
          'زیرساخت ابری، پردازش تصویر و هزینه جذب مشتری B2B',
        ],
        key_metrics: [
          'تعداد شرکت‌های فعال با بیش از ۵۰ تراکنش ماهانه',
          'نرخ تبدیل دمو به اشتراک پولی (هدف: ۲۵٪)',
        ],
        unfair_advantage: [
          'خروجی مستقیم و بی‌نقص با ۴ نرم‌افزار حسابداری پرکاربرد ایران',
        ],
      }),
  },
  {
    id: 'preset-marketplace',
    name: 'نمونه آماده: مارکت‌پلیس و پلتفرم خدمات',
    description: 'بوم مدل کسب‌وکار آماده برای پلتفرم‌های دوطرفه و واسطه‌گر.',
    framework: 'bmc',
    prefilled: true,
    defaultTitle: 'پلتفرم رزرو خدمات تخصصی منزل',
    defaultSubtitle: 'مدل کسب‌وکار · مارکت‌پلیس دوطرفه',
    createBlocks: () =>
      createBMCBlocks({
        customer_segments: [
          'خانواده‌ها و شاغلین در شهرهای بزرگ نیازمند خدمات سریع و مطمئن',
          'متخصصین و تعمیرکاران مستقل برای دریافت مشتری دائمی',
        ],
        value_propositions: [
          'برای مشتری: قیمت شفاف قبل از اعزام، ضمانت کیفیت و احراز هویت متخصص',
          'برای متخصص: درآمد پایدار، حذف زمان بیکاری و پرداخت منظم',
        ],
        channels: [
          'وب‌سایت، اپلیکیشن و سئو محلی (جستجوی خدمات در محله)',
          'تبلیغات کلیکی روی نیازهای فوری و معرفی همسایه‌ها',
        ],
        customer_relationships: [
          'پشتیبانی تلفنی لحظه‌ای حین انجام سفارش و سیستم امتیازدهی دوطرفه',
        ],
        revenue_streams: [
          'کارمزد ۱۵٪ از هر سفارش تکمیل‌شده',
          'اشتراک ماهانه جایگاه ویژه برای متخصصین با امتیاز بالا',
        ],
        key_activities: [
          'تطبیق هوشمند سفارش با نزدیک‌ترین متخصص و کنترل کیفیت مستمر',
        ],
        key_resources: [
          'شبکه متخصصین احراز هویت‌شده و الگوریتم قیمت‌گذاری شفاف',
        ],
        key_partners: [
          'شرکت‌های بیمه حوادث، درگاه‌های پرداخت امن و اتحادیه‌های صنفی',
        ],
        cost_structure: [
          'هزینه جذب دوطرفه (مشتری و متخصص) و تیم عملیات پشتیبانی',
        ],
      }),
  },
  {
    id: 'preset-bp',
    name: 'نمونه آماده: طرح کسب‌وکار محصول دیجیتال',
    description: 'جدول کامل طرح کسب‌وکار برای ارائه به شریک یا سرمایه‌گذار.',
    framework: 'business_plan',
    prefilled: true,
    defaultTitle: 'دستیار هوشمند مدیریت فروشگاه‌های اینستاگرامی',
    defaultSubtitle: 'طرح کسب‌وکار اجرایی',
    createBlocks: () =>
      createBusinessPlanBlocks({
        executive_summary: [
          'ابزار یکپارچه ثبت سفارش، مدیریت موجودی و صدور کد رهگیری پستی برای فروشندگان شبکه‌های اجتماعی',
          'هدف ۶ ماهه: رسیدن به ۱,۲۰۰ فروشگاه فعال و درآمد تکرارشونده ماهانه',
        ],
        market_opportunity: [
          'بیش از ۴۰۰ هزار فروشگاه فعال در اینستاگرام و تلگرام که سفارش را دستی مدیریت می‌کنند',
        ],
        product_value: [
          'لینک خرید سریع بدون نیاز به طراحی سایت + ارسال خودکار پیامک کد رهگیری',
        ],
        revenue_pricing: [
          'اشتراک ماهانه ۴۹۰ هزار تومان + کارمزد ۱٪ درگاه اختصاصی',
        ],
        gtm_sales: [
          'ویدیوهای آموزشی کوتاه برای پیج‌های فروشگاهی و همکاری با پلتفرم‌های پستی',
        ],
        operations_team: [
          'تیم هسته ۳ نفره (محصول، فنی، بازاریابی دیجیتال)',
        ],
        risks_moat: [
          'وابستگی به تغییرات الگوریتم پیام‌رسان‌ها -> راهکار: تمرکز بر لینک خرید وب و باشگاه مشتریان SMS',
        ],
        financial_plan: [
          'نقطه سر‌به‌سر عملیاتی در ماه هشتم با ۴۵۰ اشتراک فعال',
        ],
      }),
  },
];

export function createDocumentFromTemplate(template: CanvasTemplate): CanvasDocument {
  const now = new Date().toISOString();
  return {
    id: uid(),
    title: template.defaultTitle,
    subtitle: template.defaultSubtitle,
    framework: template.framework,
    blocks: template.createBlocks(),
    settings: { ...DEFAULT_SETTINGS },
    createdAt: now,
    updatedAt: now,
  };
}

export function switchDocumentFramework(
  doc: CanvasDocument,
  targetFramework: CanvasFramework
): CanvasDocument {
  if (doc.framework === targetFramework) return doc;
  const now = new Date().toISOString();
  if (targetFramework === 'custom') {
    return {
      ...doc,
      framework: 'custom',
      updatedAt: now,
    };
  }

  let newBlocks: CanvasBlock[] = [];
  if (targetFramework === 'lean') newBlocks = createLeanBlocks();
  else if (targetFramework === 'bmc') newBlocks = createBMCBlocks();
  else if (targetFramework === 'business_plan') newBlocks = createBusinessPlanBlocks();

  // Preserve matching keys or common content where keys overlap (e.g. cost_structure, revenue_streams, channels, customer_segments)
  const oldByKey = new Map(doc.blocks.map((b) => [b.key, b]));
  newBlocks = newBlocks.map((b) => {
    const prev = oldByKey.get(b.key);
    if (prev && (prev.items.length > 0 || prev.freeText.trim().length > 0)) {
      return {
        ...b,
        items: prev.items,
        freeText: prev.freeText,
      };
    }
    return b;
  });

  return {
    ...doc,
    framework: targetFramework,
    blocks: newBlocks,
    updatedAt: now,
  };
}

export const FRAMEWORK_LABELS: Record<CanvasFramework, string> = {
  lean: 'بوم ناب (Lean)',
  bmc: 'مدل کسب‌وکار (BMC)',
  business_plan: 'طرح کسب‌وکار',
  custom: 'بوم سفارشی',
};
