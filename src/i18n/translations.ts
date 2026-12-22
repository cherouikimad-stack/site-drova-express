export type Language = 'ar' | 'fr' | 'en';

export interface Translations {
  nav: {
    home: string;
    services: string;
    forMerchants: string;
    coverage: string;
    tracking: string;
    about: string;
    contact: string;
    developers: string;
    becomePartner: string;
    adminPortal: string;
  };
  hero: {
    brandSubtitle: string;
    tagline: string;
    arabicHeadline: string;
    leadStatement: string;
    joinCta: string;
    discoverCta: string;
    quickTrackPlaceholder: string;
    quickTrackBtn: string;
  };
  stats: {
    title: string;
    subtitle: string;
    wilayasLabel: string;
    agenciesLabel: string;
    shipmentsLabel: string;
    partnersLabel: string;
    note: string;
  };
  whyDrova: {
    title: string;
    subtitle: string;
    speedTitle: string;
    speedDesc: string;
    trackingTitle: string;
    trackingDesc: string;
    codTitle: string;
    codDesc: string;
    supportTitle: string;
    supportDesc: string;
    networkTitle: string;
    networkDesc: string;
  };
  services: {
    title: string;
    subtitle: string;
    ecommerceTitle: string;
    ecommerceDesc: string;
    codTitle: string;
    codDesc: string;
    b2bTitle: string;
    b2bDesc: string;
    docTitle: string;
    docDesc: string;
    pickupTitle: string;
    pickupDesc: string;
    proTitle: string;
    proDesc: string;
    learnMore: string;
  };
  merchants: {
    headline: string;
    subheadline: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    step4Title: string;
    step4Desc: string;
    step5Title: string;
    step5Desc: string;
    cta: string;
    advantage1: string;
    advantage2: string;
    advantage3: string;
    flowTitle: string;
  };
  howItWorks: {
    title: string;
    subtitle: string;
    step1: string;
    step1Desc: string;
    step2: string;
    step2Desc: string;
    step3: string;
    step3Desc: string;
    step4: string;
    step4Desc: string;
  };
  coverage: {
    title: string;
    subtitle: string;
    notice: string;
    searchPlaceholder: string;
    allFilter: string;
    activeFilter: string;
    comingSoonFilter: string;
    cta: string;
    activeStatus: string;
    comingSoonStatus: string;
    homeDelivery: string;
    stopDesk: string;
    agencies: string;
  };
  tracking: {
    title: string;
    subtitle: string;
    inputPlaceholder: string;
    button: string;
    notFoundTitle: string;
    notFoundDesc: string;
    origin: string;
    destination: string;
    eta: string;
    timeline: string;
    disclaimer: string;
  };
  about: {
    title: string;
    lead: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    manifestoTitle: string;
    manifestoText: string;
    cta: string;
  };
  contact: {
    title: string;
    subtitle: string;
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitBtn: string;
    submitting: string;
    successMessage: string;
    directContact: string;
    hqTitle: string;
    hqAddress: string;
  };
  partnerForm: {
    title: string;
    subtitle: string;
    storeName: string;
    contactPerson: string;
    phone: string;
    whatsapp: string;
    wilaya: string;
    commune: string;
    businessType: string;
    productCategory: string;
    estimatedParcels: string;
    currentCompany: string;
    facebook: string;
    instagram: string;
    website: string;
    notes: string;
    privacyConsent: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successNotice: string;
  };
  footer: {
    slogan: string;
    rights: string;
    quickLinks: string;
    legal: string;
    privacy: string;
    terms: string;
    social: string;
  };
}

export const translations: Record<Language, Translations> = {
  ar: {
    nav: {
      home: 'الرئيسية',
      services: 'خدماتنا',
      forMerchants: 'للتجار',
      coverage: 'التغطية والولايات',
      tracking: 'تتبع الشحنة',
      about: 'عن دروفا',
      contact: 'اتصل بنا',
      developers: 'المطورين و الـ API',
      becomePartner: 'انضم كشريك',
      adminPortal: 'بوابة الإدارة',
    },
    hero: {
      brandSubtitle: 'DROVA EXPRESS • الجزائر',
      tagline: 'NOTHING IS FAR AWAY',
      arabicHeadline: 'حلول توصيل مصممة للتجار والأعمال، من الاستلام إلى التسليم.',
      leadStatement: 'نبني البنية التحتية اللوجستية الأكثر كفاءة لربط تجارتك بعملائك عبر كامل التراب الوطني بكل دقة وسرعة.',
      joinCta: 'انضم إلى DROVA',
      discoverCta: 'اكتشف خدماتنا',
      quickTrackPlaceholder: 'أدخل رقم الشحنة (مثال: DRV-104829)',
      quickTrackBtn: 'تتبع الشحنة',
    },
    stats: {
      title: 'مؤشرات الأداء وشبكة العمل',
      subtitle: 'أرقام وإحصائيات موثوقة ومحدثة تعكس نمو وتوسع دروفا إكسبريس',
      wilayasLabel: 'ولاية متصلة',
      agenciesLabel: 'وكالة ونقطة تجميع',
      shipmentsLabel: 'طرد تم تسليمه',
      partnersLabel: 'تاجر وشريك نشط',
      note: 'يتم تحديث هذه الأرقام دورياً بناءً على العمليات الميدانية الفعلية.',
    },
    whyDrova: {
      title: 'لماذا تختار دروفا إكسبريس؟',
      subtitle: 'خمس ركائز أساسية تضمن استقرار ونمو تجارتك الإلكترونية',
      speedTitle: 'سرعة توصيل استثنائية',
      speedDesc: 'خطوط نقل يومية تربط العاصمة بمختلف المحاور الشرقية، الغربية والجنوبية لتقليص زمن التسليم.',
      trackingTitle: 'تتبع دقيق ولحظي',
      trackingDesc: 'نظام رقمي يسمح لك ولزبائنك بمتابعة مسار كل طرد خطوة بخطوة من لحظة الاستلام حتى التسليم النهائي.',
      codTitle: 'إدارة دفع آمنة (COD)',
      codDesc: 'تحصيل موثوق لمبالغ الدفع عند الاستلام مع جداول تسوية مالية دقيقة ومنتظمة لحماية سيولتك النقدية.',
      supportTitle: 'دعم مخصص للتجار',
      supportDesc: 'فريق عمليات وخدمة عملاء يتابع شحناتك ويعالج استفساراتك وتغييرات العناوين باحترافية وسرعة.',
      networkTitle: 'شبكة وطنية متنامية',
      networkDesc: 'توسع مستمر في وكالات التوصيل ونقاط الاستلام الذاتي (Stop-Desk) لتقريب المسافات للمستهلك الجزائري.',
    },
    services: {
      title: 'حلولنا اللوجستية',
      subtitle: 'خدمات متكاملة مصممة لتلبية متطلبات التجارة الإلكترونية والشركات',
      ecommerceTitle: 'توصيل التجارة الإلكترونية',
      ecommerceDesc: 'توصيل الطرود للزبائن حتى باب المنزل في مختلف الولايات مع تأكيد مواعيد التسليم مسبقاً.',
      codTitle: 'الدفع عند الاستلام (COD)',
      codDesc: 'تحصيل آمن للأموال نقداً من المشترين مع تقارير محاسبية مفصلة وتحويلات بنكية منتظمة.',
      b2bTitle: 'الخدمات اللوجستية بين الشركات (B2B)',
      b2bDesc: 'نقل البضائع والمخزون بين المستودعات والمتاجر والمصانع وفق جداول زمنية محددة.',
      docTitle: 'توصيل الوثائق والعقود',
      docDesc: 'خدمة سريعة وسرية لنقل الملفات الرسمية، الفواتير، والطرود الإدارية المستعجلة.',
      pickupTitle: 'خدمة الاستلام المباشر (Pick-up)',
      pickupDesc: 'مندوبونا يستلمون الطرود الجاهزة يومياً مباشرة من مقر عملك، ورشتك أو مستودعك.',
      proTitle: 'حلول مخصصة للمؤسسات',
      proDesc: 'عقود مرنة للشركات الكبرى ذات أحجام الشحن الضخمة مع تخصيص مسارات شحن ومستشار خاص.',
      learnMore: 'اكتشف التفاصيل',
    },
    merchants: {
      headline: 'ركز على تجارتك. نحن نتكفل بالتوصيل.',
      subheadline: 'نظام لوجستي واضح ومتكامل يضمن راحة بالك ورضا زبائنك في كل خطوة.',
      step1Title: 'إنشاء الحساب والطلب',
      step1Desc: 'تسجيل متجرك وتحديد تفاصيل الشحنات والمواقع بكل سهولة وسرعة.',
      step2Title: 'تجهيز وتغليف الشحنات',
      step2Desc: 'تجهيز طرودك مع الباركود التعريفي لضمان فرز سريع ودقيق دون أي خطأ.',
      step3Title: 'دروفا تتولى التوصيل',
      step3Desc: 'استلام الطرود من مقرك ونقلها بأمان عبر أسطول النقل الوطني المجهز.',
      step4Title: 'متابعة مسار الشحنات',
      step4Desc: 'مراقبة حالة التسليم، الإرجاعات، واستجابة الزبائن عبر التتبع الرقمي.',
      step5Title: 'استلام مستحقاتك المالية',
      step5Desc: 'تسوية سريعة وموثوقة لمداخيل الدفع عند الاستلام لحسابك التجاري.',
      cta: 'كن شريكاً لدروفا إكسبريس',
      advantage1: 'نسبة تسليم مرتفعة بفضل التواصل الاستباقي مع المشترين',
      advantage2: 'إرجاع منظم وسريع للطرود غير المستلمة',
      advantage3: 'تحويل دوري ومنتظم لمستحقات COD دون تأخير',
      flowTitle: 'رحلة الطرد: من متجرك إلى يد الزبون',
    },
    howItWorks: {
      title: 'كيف نعمل؟',
      subtitle: 'أربع مراحل سلسة لضمان أقصى درجات الفعالية والموثوقية',
      step1: '01 — الاستلام والفرز',
      step1Desc: 'جمع الطرود من التاجر وفحصها وفرزها آلياً حسب الولاية والبلدية المقصودة.',
      step2: '02 — النقل والعبور',
      step2Desc: 'نقل ليلي ونهاري سريع عبر خطوط النقل الرئيسية إلى مستودعات الفرز المحلية.',
      step3: '03 — التسليم الميداني',
      step3Desc: 'توزيع الطرد للمنزل أو تسليمه في وكالة دروفا الأقرب للزبون وفق اختياره.',
      step4: '04 — التسوية والمحاسبة',
      step4Desc: 'تأكيد التسليم في النظام وتحويل المبالغ المحصلة إلى حساب التاجر.',
    },
    coverage: {
      title: 'شبكة التغطية الوطنية',
      subtitle: 'نحن نطور ونوسع شبكتنا باستمرار عبر كافة ولايات الجزائر',
      notice: 'نحن نطور تدريجياً شبكتنا عبر الجزائر. لا نعلن عن تغطية أي ولاية قبل جاهزية العمليات الميدانية والوكالات التابعة لها.',
      searchPlaceholder: 'ابحث برقم الولاية أو الاسم (مثال: 16، وهران، سطيف...)',
      allFilter: 'الكل',
      activeFilter: 'ولايات نشطة',
      comingSoonFilter: 'قريباً',
      cta: 'تحقق من ولايتك',
      activeStatus: 'نشطة ومغطاة',
      comingSoonStatus: 'توسع قريباً',
      homeDelivery: 'توصيل للمنزل',
      stopDesk: 'استلام من الوكالة',
      agencies: 'وكالات',
    },
    tracking: {
      title: 'تتبع شحنتك',
      subtitle: 'أدخل رقم الشحنة لمعرفة موقع طردك وحالة التوصيل الحالية فوراً',
      inputPlaceholder: 'أدخل رقم التتبع (مثال: DRV-882390 أو DZ-102938)',
      button: 'تتبع الآن',
      notFoundTitle: 'رقم الشحنة غير مسجل',
      notFoundDesc: 'يرجى التأكد من كتابة الرمز بشكل صحيح. إذا قمت بالشراء حديثاً، قد يستغرق تسجيل الطرد بضع ساعات.',
      origin: 'الانطلاق',
      destination: 'الوجهة',
      eta: 'الموعد المتوقع',
      timeline: 'مسار الشحنة الزمني',
      disclaimer: 'خدمة التتبع مرتبطة بنظام دروفا إكسبريس المستقل لتحديثات الشحنات العامة.',
    },
    about: {
      title: 'عن دروفا إكسبريس',
      lead: 'شركة لوجستية وتوصيل جزائرية طموحة، بنيت على أسس تكنولوجية صلبة لخدمة التجارة الرقمية واحتياجات السوق الوطنية.',
      pillar1Title: 'الهوية والالتزام الجزائري',
      pillar1Desc: 'نفهم تماماً خصوصيات وتحديات التجارة المحلية والجغرافيا الجزائرية، ونصمم حلولنا لتلائم بيئة العمل الوطنية.',
      pillar2Title: 'الاعتمادية والشفافية',
      pillar2Desc: 'علاقتنا مع التجار والزبائن مبنية على الوضوح التام في المواعيد، التدقيق المالي، والمسؤولية في كل شحنة.',
      pillar3Title: 'التكنولوجيا والتوسع',
      pillar3Desc: 'نستثمر في البنية الرقمية لنواكب التطور السريع للتجارة الإلكترونية مع التزامنا بالتوسع المنظم ذي الجودة الثابتة.',
      manifestoTitle: 'شعارنا ورؤيتنا',
      manifestoText: '«NOTHING IS FAR AWAY» ليس مجرد شعار، بل التزام يومي بتقليص المسافات وربط كل نقطة في الجزائر بشبكة لوجستية ذكية وموثوقة.',
      cta: 'اكتشف خدماتنا',
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'فريق دروفا إكسبريس مستعد للإجابة عن تساؤلاتك ودعم أعمالك',
      nameLabel: 'الاسم الكامل',
      phoneLabel: 'رقم الهاتف (الجزائر)',
      emailLabel: 'البريد الإلكتروني',
      subjectLabel: 'الموضوع',
      messageLabel: 'رسالتك أو استفسارك',
      submitBtn: 'إرسال الرسالة',
      submitting: 'جاري الإرسال...',
      successMessage: 'تم إرسال رسالتك بنجاح. سيتواصل معك فريقنا في أقرب وقت.',
      directContact: 'معلومات الاتصال المباشر',
      hqTitle: 'المقر الرئيسي',
      hqAddress: 'Aflou city zahi ben Aissa',
    },
    partnerForm: {
      title: 'طلب انضمام شريك / تاجر',
      subtitle: 'انضم إلى شبكة دروفا إكسبريس وابدأ في شحن طرودك بأمان وسرعة',
      storeName: 'اسم المتجر أو الشركة *',
      contactPerson: 'الشخص المسؤول عن الاتصال *',
      phone: 'رقم الهاتف للتواصل *',
      whatsapp: 'رقم الواتساب (اختياري)',
      wilaya: 'الولاية الرئيسية للمتجر / المخزن *',
      commune: 'البلدية أو الحي *',
      businessType: 'نوع النشاط التجاري *',
      productCategory: 'صنف المنتجات المشحونة *',
      estimatedParcels: 'متوسط عدد الطرود اليومية المتوقعة *',
      currentCompany: 'شركة التوصيل الحالية (إن وجدت)',
      facebook: 'رابط صفحة فيسبوك',
      instagram: 'رابط صفحة إنستغرام',
      website: 'الموقع الإلكتروني للمتجر (إن وجد)',
      notes: 'ملاحظات أو متطلبات خاصة بالنشاط',
      privacyConsent: 'أوافق على معالجة واستخدام بياناتي الشخصية والتجارية لغرض التواصل معي وتقديم خدمات دروفا إكسبريس وفق سياسة الخصوصية. *',
      submit: 'إرسال طلب الشراكة',
      submitting: 'جاري حفظ البيانات...',
      successTitle: 'تم إرسال طلبك بنجاح!',
      successNotice: 'شكراً لثقتكم في دروفا إكسبريس. تم تسجيل طلب انضمام متجركم وسيقوم مستشار العلاقات التجارية بالتواصل معكم لتفعيل الحساب.',
    },
    footer: {
      slogan: 'NOTHING IS FAR AWAY',
      rights: 'جميع الحقوق محفوظة © DROVA Express. شركة توصيل ولوجستيك جزائرية.',
      quickLinks: 'روابط سريعة',
      legal: 'الشؤون القانونية',
      privacy: 'سياسة الخصوصية',
      terms: 'الشروط والأحكام',
      social: 'تابعنا على وسائل التواصل',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      services: 'Services',
      forMerchants: 'Commerçants',
      coverage: 'Couverture',
      tracking: 'Suivi Colis',
      about: 'À propos',
      contact: 'Contact',
      developers: 'API & Développeurs',
      becomePartner: 'Devenir Partenaire',
      adminPortal: 'Portail Admin',
    },
    hero: {
      brandSubtitle: 'DROVA EXPRESS • ALGÉRIE',
      tagline: 'NOTHING IS FAR AWAY',
      arabicHeadline: 'Solutions de livraison pensées pour les commerçants et les entreprises.',
      leadStatement: 'Nous développons une infrastructure logistique technologique et fiable pour connecter vos ventes à vos clients à travers toute l’Algérie.',
      joinCta: 'Rejoindre DROVA',
      discoverCta: 'Découvrir nos services',
      quickTrackPlaceholder: 'N° de suivi (ex: DRV-104829)',
      quickTrackBtn: 'Suivre le colis',
    },
    stats: {
      title: 'Indicateurs clés & Réseau',
      subtitle: 'Des données vérifiables reflétant le déploiement opérationnel de DROVA Express',
      wilayasLabel: 'Wilayas desservies',
      agenciesLabel: 'Agences & Relais',
      shipmentsLabel: 'Colis acheminés',
      partnersLabel: 'Marchands partenaires',
      note: 'Ces chiffres sont mis à jour périodiquement sur la base de nos opérations réelles.',
    },
    whyDrova: {
      title: 'Pourquoi choisir DROVA ?',
      subtitle: 'Cinq engagements structurants pour propulser votre e-commerce',
      speedTitle: 'Livraison Rapide & Fluide',
      speedDesc: 'Lignes régulières inter-wilayas reliant le centre aux axes Est, Ouest et Sud.',
      trackingTitle: 'Suivi Transparent & Numérique',
      trackingDesc: 'Une visibilité continue sur le parcours de chaque colis pour vous et vos clients.',
      codTitle: 'Gestion Rigoureuse du COD',
      codDesc: 'Encaissement sécurisé et versements réguliers pour préserver votre trésorerie.',
      supportTitle: 'Support Marchand Réactif',
      supportDesc: 'Une équipe dédiée pour résoudre rapidement chaque incident de livraison.',
      networkTitle: 'Réseau National en Expansion',
      networkDesc: 'Déploiement continu d’agences et de points de retrait au plus près des acheteurs.',
    },
    services: {
      title: 'Nos Services Logistiques',
      subtitle: 'Des solutions complètes pour soutenir la croissance de votre activité',
      ecommerceTitle: 'Livraison E-Commerce',
      ecommerceDesc: 'Livraison à domicile avec préavis téléphonique et confirmation préalable avec le client.',
      codTitle: 'Cash on Delivery (COD)',
      codDesc: 'Encaissement des fonds à la livraison et traçabilité financière de chaque centime.',
      b2bTitle: 'Logistique B2B & Fret',
      b2bDesc: 'Transport de stocks, réapprovisionnement de boutiques et transferts inter-agences.',
      docTitle: 'Courrier & Documents Express',
      docDesc: 'Acheminement confidentiel et urgent de dossiers administratifs et factures.',
      pickupTitle: 'Ramassage Dédié (Pick-up)',
      pickupDesc: 'Collecte quotidienne de vos colis directement à votre boutique ou entrepôt.',
      proTitle: 'Solutions Entreprises',
      proDesc: 'Contrats logistiques sur mesure pour les volumes industriels et grands comptes.',
      learnMore: 'En savoir plus',
    },
    merchants: {
      headline: 'Concentrez-vous sur vos ventes. Nous assurons la livraison.',
      subheadline: 'Un écosystème logistique pensé pour simplifier le quotidien des e-commerçants.',
      step1Title: '01. Inscription & Demande',
      step1Desc: 'Enregistrez votre commerce et bénéficiez immédiatement de conseils logistiques.',
      step2Title: '02. Préparation des Colis',
      step2Desc: 'Étiquetez vos expéditions avec le code-barres DROVA pour un tri sans faille.',
      step3Title: '03. Prise en charge DROVA',
      step3Desc: 'Nos livreurs collectent vos colis et les acheminent via nos axes nationaux.',
      step4Title: '04. Suivi des Expéditions',
      step4Desc: 'Consultez en direct l’évolution des livraisons et les confirmations de réception.',
      step5Title: '05. Encaissement & Règlements',
      step5Desc: 'Recevez vos versements COD de façon transparente et périodique.',
      cta: 'Devenir Partenaire DROVA',
      advantage1: 'Taux de livraison optimisé grâce à la confirmation d’adresse',
      advantage2: 'Retour rapide et soigné des colis non livrés',
      advantage3: 'Versements bancaires stables et sans mauvaise surprise',
      flowTitle: 'Flux logistique : Du marchand au client final',
    },
    howItWorks: {
      title: 'Fonctionnement Opérationnel',
      subtitle: 'Un processus en 4 étapes garantissant rigueur et traçabilité',
      step1: '01 — Ramassage & Tri',
      step1Desc: 'Collecte chez l’expéditeur, pesée et tri automatisé par wilaya.',
      step2: '02 — Transit Routier',
      step2Desc: 'Acheminement sécurisé vers les centres de distribution régionaux.',
      step3: '03 — Distribution',
      step3Desc: 'Livraison à domicile ou mise à disposition en agence (Stop-Desk).',
      step4: '04 — Règlement',
      step4Desc: 'Validation informatique et rétrocession des montants perçus.',
    },
    coverage: {
      title: 'Réseau de Couverture Nationale',
      subtitle: 'Nous développons progressivement notre réseau à travers l’Algérie',
      notice: 'Nous développons progressivement notre réseau à travers l’Algérie. Seules les wilayas opérationnelles et vérifiées sont déclarées actives.',
      searchPlaceholder: 'Rechercher par code ou nom de wilaya (ex: 16, Oran, Sétif...)',
      allFilter: 'Toutes',
      activeFilter: 'Wilayas Actives',
      comingSoonFilter: 'Bientôt disponible',
      cta: 'Consulter la couverture',
      activeStatus: 'Active & Opérationnelle',
      comingSoonStatus: 'En cours de déploiement',
      homeDelivery: 'Livraison à domicile',
      stopDesk: 'Retrait en agence',
      agencies: 'Agences',
    },
    tracking: {
      title: 'Suivre Votre Colis',
      subtitle: 'Entrez votre numéro de bordereau pour connaître la position exacte de votre envoi',
      inputPlaceholder: 'Entrez le numéro de suivi (ex: DRV-882390 ou DZ-102938)',
      button: 'Rechercher',
      notFoundTitle: 'Numéro de colis non identifié',
      notFoundDesc: 'Veuillez vérifier la saisie. Si l’envoi est très récent, l’enregistrement initial peut prendre quelques heures.',
      origin: 'Origine',
      destination: 'Destination',
      eta: 'Délai estimé',
      timeline: 'Historique des étapes',
      disclaimer: 'Interface de suivi public reliée au service public DROVA Express.',
    },
    about: {
      title: 'À Propos de DROVA Express',
      lead: 'Une entreprise algérienne de livraison et logistique, alliant rigueur opérationnelle et solutions technologiques modernes.',
      pillar1Title: 'Ancrage & Identité Algérienne',
      pillar1Desc: 'Conception adaptée à la réalité géographique et commerciale de notre pays.',
      pillar2Title: 'Fiabilité & Clarté',
      pillar2Desc: 'Des engagements tenus sur les délais, le soin des colis et les flux financiers.',
      pillar3Title: 'Technologie & Maîtrise',
      pillar3Desc: 'Des outils numériques modernes pour fluidifier la relation marchand-transporteur.',
      manifestoTitle: 'Notre Conviction',
      manifestoText: '«NOTHING IS FAR AWAY» : Chaque ville, chaque commerce et chaque client méritent un accès rapide et sans obstacle à ce dont ils ont besoin.',
      cta: 'Découvrir nos solutions',
    },
    contact: {
      title: 'Contactez-Nous',
      subtitle: 'Une question, un devis ou une demande d’assistance ? Notre équipe est à votre écoute.',
      nameLabel: 'Nom complet',
      phoneLabel: 'Numéro de téléphone (Algérie)',
      emailLabel: 'Adresse email',
      subjectLabel: 'Objet du message',
      messageLabel: 'Votre message',
      submitBtn: 'Envoyer le message',
      submitting: 'Envoi en cours...',
      successMessage: 'Votre message a été envoyé avec succès. Notre équipe vous répondra dans les plus brefs délais.',
      directContact: 'Coordonnées directes',
      hqTitle: 'Siège Opérationnel',
      hqAddress: 'Aflou city zahi ben Aissa',
    },
    partnerForm: {
      title: 'Devenir Partenaire Marchand',
      subtitle: 'Remplissez le formulaire ci-dessous pour ouvrir un compte expéditeur DROVA Express',
      storeName: 'Nom de la boutique ou entreprise *',
      contactPerson: 'Nom et prénom du responsable *',
      phone: 'Numéro de téléphone principal *',
      whatsapp: 'Numéro WhatsApp (facultatif)',
      wilaya: 'Wilaya principale d’expédition *',
      commune: 'Commune / Localité *',
      businessType: 'Type d’activité *',
      productCategory: 'Catégorie de produits *',
      estimatedParcels: 'Volume moyen estimé par jour *',
      currentCompany: 'Société de livraison actuelle (le cas échéant)',
      facebook: 'Lien de la page Facebook',
      instagram: 'Lien de la page Instagram',
      website: 'Site internet (si disponible)',
      notes: 'Remarques ou spécificités logistiques',
      privacyConsent: 'J’accepte le traitement de mes données afin d’être contacté(e) concernant les services de DROVA Express conformément à la politique de confidentialité. *',
      submit: 'Envoyer la demande de partenariat',
      submitting: 'Enregistrement en cours...',
      successTitle: 'Demande enregistrée avec succès !',
      successNotice: 'Votre demande a été envoyée avec succès. Un conseiller commercial DROVA vous contactera très prochainement.',
    },
    footer: {
      slogan: 'NOTHING IS FAR AWAY',
      rights: 'Tous droits réservés © DROVA Express. Logistique et livraison express en Algérie.',
      quickLinks: 'Liens rapides',
      legal: 'Mentions légales',
      privacy: 'Politique de confidentialité',
      terms: 'Conditions Générales d’Utilisation',
      social: 'Réseaux sociaux',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      forMerchants: 'Merchants',
      coverage: 'Coverage',
      tracking: 'Tracking',
      about: 'About',
      contact: 'Contact',
      developers: 'API & Developers',
      becomePartner: 'Become a Partner',
      adminPortal: 'Admin Portal',
    },
    hero: {
      brandSubtitle: 'DROVA EXPRESS • ALGERIA',
      tagline: 'NOTHING IS FAR AWAY',
      arabicHeadline: 'حلول توصيل مصممة للتجار والأعمال، من الاستلام إلى التسليم.',
      leadStatement: 'Building high-performance logistics infrastructure connecting merchants to consumers across Algeria with reliability, speed, and precision.',
      joinCta: 'Join DROVA',
      discoverCta: 'Our Services',
      quickTrackPlaceholder: 'Tracking number (e.g. DRV-104829)',
      quickTrackBtn: 'Track Shipment',
    },
    stats: {
      title: 'Performance & Network',
      subtitle: 'Transparent and verifiable metrics reflecting DROVA Express field operations',
      wilayasLabel: 'Connected Wilayas',
      agenciesLabel: 'Agencies & Hubs',
      shipmentsLabel: 'Parcels Delivered',
      partnersLabel: 'Active Partners',
      note: 'These figures are updated periodically from live operational milestones.',
    },
    whyDrova: {
      title: 'Why DROVA Express?',
      subtitle: 'Five core commitments engineered to grow your e-commerce enterprise',
      speedTitle: 'Reliable Speed',
      speedDesc: 'Consistent inter-wilaya transit linking the capital to eastern, western and southern arteries.',
      trackingTitle: 'Transparent Real-time Tracking',
      trackingDesc: 'Digital end-to-end visibility so both you and your buyers stay informed.',
      codTitle: 'Disciplined COD Handling',
      codDesc: 'Secure cash on delivery collection with punctual financial settlements.',
      supportTitle: 'Dedicated Merchant Support',
      supportDesc: 'Professional operations team addressing questions and address updates swiftly.',
      networkTitle: 'Expanding National Reach',
      networkDesc: 'Strategic branch and pick-up point growth to reach every Algerian consumer.',
    },
    services: {
      title: 'Our Logistics Services',
      subtitle: 'Comprehensive transport solutions engineered for modern commerce',
      ecommerceTitle: 'E-Commerce Parcel Delivery',
      ecommerceDesc: 'Home delivery with prior phone confirmation and customer appointment setting.',
      codTitle: 'Cash on Delivery (COD)',
      codDesc: 'Safe cash collection at the doorstep with auditable accounting reports.',
      b2bTitle: 'B2B & Freight Transport',
      b2bDesc: 'Stock replenishment, inter-store transfers, and bulk business logistics.',
      docTitle: 'Express Documents & Contracts',
      docDesc: 'Urgent, confidential courier services for corporate filings and invoices.',
      pickupTitle: 'Direct Merchant Pick-up',
      pickupDesc: 'Scheduled daily parcel pickups right from your store or distribution warehouse.',
      proTitle: 'Enterprise Logistics',
      proDesc: 'Tailored contracts and dedicated routing for high-volume corporate clients.',
      learnMore: 'Learn More',
    },
    merchants: {
      headline: 'Focus on your business. We handle the delivery.',
      subheadline: 'A structured logistics partner engineered to scale your customer satisfaction.',
      step1Title: '01. Create your request',
      step1Desc: 'Register your merchant account and specify your dispatch locations.',
      step2Title: '02. Prepare your shipments',
      step2Desc: 'Label your packages with barcodes for accurate, high-speed sorting.',
      step3Title: '03. DROVA handles delivery',
      step3Desc: 'We collect your packages and transport them via our national fleet.',
      step4Title: '04. Track your shipments',
      step4Desc: 'Monitor real-time progress and delivery confirmations online.',
      step5Title: '05. Receive your settlements',
      step5Desc: 'Get predictable, transparent bank transfers for collected COD funds.',
      cta: 'Become a DROVA Partner',
      advantage1: 'High completion rate powered by customer address confirmation',
      advantage2: 'Organized and prompt return processing for non-delivered goods',
      advantage3: 'Regular and dependable COD fund reconciliation',
      flowTitle: 'The Fulfillment Flow: Merchant to Customer',
    },
    howItWorks: {
      title: 'How It Works',
      subtitle: 'A clean 4-stage operational journey designed for utmost reliability',
      step1: '01 — Pickup',
      step1Desc: 'Parcels collected from the sender and weighed at the processing station.',
      step2: '02 — Transport',
      step2Desc: 'Overnight line-haul transit along major national logistics arteries.',
      step3: '03 — Delivery',
      step3Desc: 'Final-mile doorstep delivery or Stop-Desk pickup at the nearest agency.',
      step4: '04 — Settlement',
      step4Desc: 'Delivery status confirmed and funds cleared for merchant payout.',
    },
    coverage: {
      title: 'National Coverage Network',
      subtitle: 'We are progressively developing our network across Algeria',
      notice: 'We are progressively expanding our coverage network across Algeria. Only operational wilayas with ready facilities are listed as active.',
      searchPlaceholder: 'Search by Wilaya code or name (e.g. 16, Oran, Constantine...)',
      allFilter: 'All',
      activeFilter: 'Active Wilayas',
      comingSoonFilter: 'Coming Soon',
      cta: 'View Coverage Details',
      activeStatus: 'Active & Operational',
      comingSoonStatus: 'Expanding Soon',
      homeDelivery: 'Home Delivery',
      stopDesk: 'Agency Pickup',
      agencies: 'Agencies',
    },
    tracking: {
      title: 'Track Your Shipment',
      subtitle: 'Enter your tracking number to view real-time transit status',
      inputPlaceholder: 'Enter tracking code (e.g. DRV-882390 or DZ-102938)',
      button: 'Track',
      notFoundTitle: 'Shipment Not Found',
      notFoundDesc: 'Please verify the tracking code entered. Newly booked parcels may take a short time to appear.',
      origin: 'Origin',
      destination: 'Destination',
      eta: 'Estimated Arrival',
      timeline: 'Transit Timeline',
      disclaimer: 'Public inquiry service connected to the independent DROVA Express portal.',
    },
    about: {
      title: 'About DROVA Express',
      lead: 'An ambitious Algerian logistics company combining operational discipline with contemporary technology.',
      pillar1Title: 'Algerian Identity & Local Context',
      pillar1Desc: 'Built around the geographical and commercial realities of the Algerian market.',
      pillar2Title: 'Reliability & Integrity',
      pillar2Desc: 'Honest communication, reliable timelines, and transparent financial reconciliation.',
      pillar3Title: 'Technology & Continuous Growth',
      pillar3Desc: 'Modern digital tooling paired with steady, qualitative network expansion.',
      manifestoTitle: 'Our Brand Promise',
      manifestoText: '«NOTHING IS FAR AWAY» is our daily dedication to shrinking physical distances and connecting every Algerian merchant to their customers.',
      cta: 'Explore Our Services',
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'Have a question or request? The DROVA Express team is here to assist.',
      nameLabel: 'Full Name',
      phoneLabel: 'Phone Number (Algeria)',
      emailLabel: 'Email Address',
      subjectLabel: 'Subject',
      messageLabel: 'Your Message',
      submitBtn: 'Send Message',
      submitting: 'Sending...',
      successMessage: 'Your message has been sent successfully. Our team will get back to you shortly.',
      directContact: 'Direct Contact Details',
      hqTitle: 'Headquarters',
      hqAddress: 'Aflou city zahi ben Aissa',
    },
    partnerForm: {
      title: 'Become a Partner / Merchant Registration',
      subtitle: 'Join the DROVA Express logistics network and elevate your e-commerce delivery',
      storeName: 'Store or Company Name *',
      contactPerson: 'Contact Person Name *',
      phone: 'Phone Number *',
      whatsapp: 'WhatsApp Number (Optional)',
      wilaya: 'Primary Dispatch Wilaya *',
      commune: 'Commune / City *',
      businessType: 'Business Type *',
      productCategory: 'Product Category *',
      estimatedParcels: 'Estimated Daily Parcel Volume *',
      currentCompany: 'Current Delivery Company (If any)',
      facebook: 'Facebook Page URL',
      instagram: 'Instagram Page URL',
      website: 'Store Website (If any)',
      notes: 'Additional Notes or Requirements',
      privacyConsent: 'I agree to the processing of my information for the purpose of contacting me regarding DROVA Express services in accordance with the Privacy Policy. *',
      submit: 'Submit Partnership Request',
      submitting: 'Saving Details...',
      successTitle: 'Application Submitted Successfully!',
      successNotice: 'Votre demande a été envoyée avec succès. A DROVA representative will review your profile and contact you promptly.',
    },
    footer: {
      slogan: 'NOTHING IS FAR AWAY',
      rights: 'All rights reserved © DROVA Express. Algerian Express Delivery & Logistics.',
      quickLinks: 'Quick Links',
      legal: 'Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      social: 'Follow Us',
    },
  },
};
