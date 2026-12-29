export const PROJECT_IDS = ['tower', 'library', 'house', 'school', 'terraces'];
export const FLOORS = ['home', 'about', 'services', 'projects', 'design', 'teams', 'news', 'careers', 'questions', 'contact'];

const en = {
  name: 'Tabeq', other: 'العربية', skip: 'Skip to content', menu: 'Menu', close: 'Close', search: 'Search', searchHint: 'Search projects, services and pages', nothing: 'Nothing found. Try another word.',
  toNight: 'Switch to night', toDay: 'Switch to day', up: 'One floor up', down: 'One floor down', floor: 'Floor', ground: 'G',
  nav: { home: 'Ground floor', about: 'About', services: 'Services', projects: 'Projects', design: 'Cost estimate', teams: 'Teams', news: 'News', careers: 'Careers', questions: 'Questions', contact: 'Contact' },
  build: {
    model: 'A building going up as you scroll', start: 'Scroll to build', cta: 'What will my home cost?',
    steps: [
      ['We draw it, then we build it', 'Tabeq is one company for architecture, engineering and construction. Scroll, and watch a building go up.'],
      ['It starts under the ground', 'We test the soil and set the grid before anyone talks about colours.'],
      ['One floor at a time', 'Every storey is checked before the next one is lifted.'],
      ['The skin that keeps the heat out', 'The fins are angled for the sun on this street, not copied from another one.'],
      ['Lights on', 'You get the keys, the drawings and a team that still answers the phone.'],
    ],
  },
  about: {
    title: 'The people who draw it are the people who build it', text: 'Most buildings change hands five times before anyone moves in, and something is lost each time. We keep architects, engineers and builders at one table from the first sketch to the last door handle.',
    points: [['One contract', 'A single price and a single programme, agreed before work starts.'], ['One model', 'Everyone works from the same 3D model, so surprises happen on screen.'], ['One team', 'The site manager joins during design, not after it.']],
  },
  services: {
    title: 'What we do',
    list: [
      ['Architecture', 'From a first sketch to permit drawings.', 'Site studies, concept, 3D model, permits and construction drawings.'],
      ['Structure and services', 'Frames, foundations, power, water and air.', 'Calculations, coordination and checks, all inside the shared model.'],
      ['Construction', 'Our own site managers and trusted trades.', 'Programme, safety, quality checks on every floor, and a weekly photo report.'],
      ['Interiors', 'Rooms that work on an ordinary Tuesday.', 'Space planning, lighting, joinery and furniture.'],
      ['Renovation', 'New life for buildings that still stand.', 'Surveys, strengthening, new facades and lower energy use.'],
      ['Aftercare', 'We come back when the season changes.', 'Inspections, repairs and a handbook written for people, not engineers.'],
    ],
  },
  projects: {
    title: 'Projects, by day and by night', text: 'Drag the line across the picture to change the hour.', slider: 'Day and night', day: 'Day', night: 'Night', facts: ['Type', 'Size', 'Storeys'],
    items: {
      tower: ['Masar Tower', 'Offices', '14,400 m²', '20', 'Each floor turns by one and a half degrees, and the fins open and close with it, so no desk faces the full sun.'],
      library: ['Satr Library', 'Public library', '1,350 m²', '3', 'Three rooms stacked like books. The gaps between them became reading terraces.'],
      house: ['House of Shade', 'Private home', '420 m²', '2', 'The upper floor reaches over the terrace, so the garden is usable at noon.'],
      school: ['Oasis School', 'Education', '3,900 m²', '2', 'Classrooms face a courtyard with one big tree. The arcade keeps every walk in the shade.'],
      terraces: ['Saha Terraces', '39 homes', '5,800 m²', '6', 'The block steps back floor by floor, and each roof is the garden of the home above.'],
    },
  },
  design: {
    title: 'What will my home cost?', text: 'Choose the size and the finish. You get a price range and a build time before you call anyone.', model: 'A simple 3D model of your home. Drag to turn it.',
    floors: 'Floors', width: 'Width', depth: 'Depth', finish: 'Finish', finishes: { standard: 'Standard', good: 'Good', premium: 'Premium' }, facade: 'Facade', facades: { glass: 'Glass', stone: 'Stone', fins: 'Fins' }, garden: 'Roof garden', gardenOn: 'Yes', gardenOff: 'No',
    out: ['Estimated price', 'Built area', 'Time to finish'], m2: 'm²', m: 'm', months: 'months', schedule: 'Schedule', phases: { design: 'Design', ground: 'Ground', frame: 'Frame', skin: 'Facade', finish: 'Finishing' },
    note: 'Example prices made up for this concept. They are not an offer.', send: 'Ask for an exact price', copy: 'Copy link', copied: 'Link copied', failed: 'Copying is blocked here', surprise: 'Show me an example', replay: 'Build it again',
  },
  teams: {
    title: 'Five teams, one table',
    list: [['Design studio', 'Architects and interior designers. They ask how you live before they draw where.'], ['Engineering', 'Structure, power, water and air, solved together instead of one after another.'], ['Site', 'Site managers, surveyors and trades. They sign off each floor by hand.'], ['Client care', 'One person who knows your project and calls you every Thursday.'], ['Research', 'Materials, shade and energy. They test at full size in our yard.']],
  },
  news: {
    title: 'News', read: 'Read', items: [
      ['library', 'Satr Library opens its reading terraces', 'The gaps between the three volumes are now the most loved seats in the building.', 'The first plan had no terraces at all. When we turned the middle volume to protect an old tree, two gaps appeared. We put benches in them, and readers did the rest.'],
      ['school', 'Why the arcade came before the classrooms', 'Shade first: how one walk decided the plan of Oasis School.', 'We drew the path a child takes from the gate to the last classroom, then kept all of it in the shade. Everything else in the plan was placed around that line.'],
      ['tower', 'Testing 1,360 fins before making one', 'What a week of sun studies changed at Masar Tower.', 'Every fin has its own angle. We ran the sun across the model hour by hour, and turned each one until the desks behind it stayed bright without glare.'],
    ],
  },
  careers: {
    title: 'Come and build with us', text: 'We hire for care and teach the rest.', apply: 'Apply',
    jobs: [['Architect', 'Design studio', 'You enjoy a detail at 1:5 as much as a plan at 1:500.'], ['Site engineer', 'Site', 'You read drawings well and people even better.'], ['3D visual artist', 'Design studio', 'You make a building feel real before it exists. Blender is our main tool.']],
  },
  questions: {
    title: 'Before you ask',
    list: [['Can I hire you for design only?', 'Yes. You can also stop after any phase and keep the drawings.'], ['When do I know the price?', 'After the concept phase. It is fixed before construction starts.'], ['Do you renovate?', 'Yes. We start with a survey, and tell you honestly if a new building makes more sense.'], ['Can I visit the site?', 'Every week, with your site manager. Boots are on us.']],
  },
  contact: {
    title: 'Tell us what you want to build', name: 'Name', email: 'Email', topic: 'Topic', topics: ['A new building', 'A renovation', 'A job', 'Something else'], message: 'Message', send: 'Check my message', attached: 'Your home', remove: 'Remove',
    errors: { name: 'Enter your name.', email: 'Enter an email such as name@example.com.', message: 'Write a few words about your project.' },
    done: 'Everything is filled in. This is a concept site, so nothing was sent.',
  },
  foot: 'Tabeq is a fictional company. UX/UI design and Blender visuals by inasK0.', top: 'Back to the ground floor',
};

const ar = {
  name: 'طابق', other: 'English', skip: 'انتقل إلى المحتوى', menu: 'القائمة', close: 'إغلاق', search: 'بحث', searchHint: 'ابحث في المشاريع والخدمات والصفحات', nothing: 'لا نتائج. جرّب كلمة أخرى.',
  toNight: 'التبديل إلى الليل', toDay: 'التبديل إلى النهار', up: 'طابق للأعلى', down: 'طابق للأسفل', floor: 'الطابق', ground: 'أ',
  nav: { home: 'الأرضي', about: 'من نحن', services: 'الخدمات', projects: 'المشاريع', design: 'تكلفة البناء', teams: 'الفرق', news: 'الأخبار', careers: 'الوظائف', questions: 'الأسئلة', contact: 'تواصل' },
  build: {
    model: 'مبنى يرتفع مع التمرير', start: 'مرّر لتبني', cta: 'كم يكلّف بيتي؟',
    steps: [
      ['نرسمه، ثم نبنيه', 'طابق شركة واحدة للعمارة والهندسة والبناء. مرّر الصفحة وشاهد المبنى يرتفع.'],
      ['البداية تحت الأرض', 'نفحص التربة ونحدد الشبكة قبل أن يتحدث أحد عن الألوان.'],
      ['طابقاً بعد طابق', 'نفحص كل طابق قبل أن نرفع الذي يليه.'],
      ['واجهة تصدّ الحر', 'زوايا الكاسرات محسوبة لشمس هذا الشارع، وليست منسوخة من شارع آخر.'],
      ['أُضيئت الأنوار', 'تستلم المفاتيح والمخططات، وفريقاً يرد على الهاتف بعد التسليم.'],
    ],
  },
  about: {
    title: 'من يرسمه هو من يبنيه', text: 'تنتقل معظم المباني بين خمس جهات قبل أن يسكنها أحد، ويضيع شيء في كل مرة. نحن نجمع المعماري والمهندس والبنّاء حول طاولة واحدة من أول خط إلى آخر مقبض باب.',
    points: [['عقد واحد', 'سعر واحد وجدول واحد نتفق عليهما قبل البدء.'], ['نموذج واحد', 'يعمل الجميع على النموذج نفسه، فتظهر المفاجآت على الشاشة.'], ['فريق واحد', 'ينضم مدير الموقع أثناء التصميم، لا بعده.']],
  },
  services: {
    title: 'ماذا نقدّم',
    list: [
      ['العمارة', 'من أول رسمة إلى مخططات الترخيص.', 'دراسة الموقع والفكرة والنموذج ثلاثي الأبعاد والتراخيص ومخططات التنفيذ.'],
      ['الإنشاء والأنظمة', 'الهياكل والأساسات والكهرباء والماء والهواء.', 'الحسابات والتنسيق والمراجعة، كلها داخل النموذج المشترك.'],
      ['البناء', 'مديرو مواقع من فريقنا وحرفيون نثق بهم.', 'الجدول والسلامة وفحص الجودة لكل طابق وتقرير مصوّر كل أسبوع.'],
      ['التصميم الداخلي', 'غرف تناسب أيامك العادية.', 'توزيع المساحات والإضاءة والنجارة والأثاث.'],
      ['الترميم', 'حياة جديدة لمبانٍ ما زالت قائمة.', 'المسح والتدعيم وواجهات جديدة واستهلاك أقل للطاقة.'],
      ['ما بعد التسليم', 'نعود إليك مع تغيّر الفصول.', 'فحص وإصلاح ودليل مكتوب للناس لا للمهندسين.'],
    ],
  },
  projects: {
    title: 'مشاريعنا، نهاراً وليلاً', text: 'اسحب الخط فوق الصورة لتغيّر الوقت.', slider: 'النهار والليل', day: 'نهار', night: 'ليل', facts: ['النوع', 'المساحة', 'الطوابق'],
    items: {
      tower: ['برج المسار', 'مكاتب', '14,400 م²', '20', 'يدور كل طابق درجة ونصفاً، وتنفتح الكاسرات وتنغلق معه، فلا يواجه أي مكتب الشمس مباشرة.'],
      library: ['مكتبة السطر', 'مكتبة عامة', '1,350 م²', '3', 'ثلاث قاعات مكدّسة كالكتب، والفراغات بينها صارت شرفات للقراءة.'],
      house: ['بيت الظلال', 'منزل خاص', '420 م²', '2', 'يمتد الطابق العلوي فوق الشرفة، فتبقى الحديقة صالحة للجلوس ظهراً.'],
      school: ['مدرسة الواحة', 'تعليم', '3,900 م²', '2', 'تطل الصفوف على فناء فيه شجرة كبيرة، والرواق يبقي كل ممشى في الظل.'],
      terraces: ['شرفات الساحة', '39 منزلاً', '5,800 م²', '6', 'يتراجع المبنى طابقاً بعد طابق، وكل سقف حديقة للمنزل الذي فوقه.'],
    },
  },
  design: {
    title: 'كم يكلّف بيتي؟', text: 'اختر الحجم ومستوى التشطيب، واعرف السعر التقريبي ومدة البناء قبل أن تتصل بأحد.', model: 'نموذج بسيط لبيتك بالأبعاد الثلاثة. اسحب لتديره.',
    floors: 'الطوابق', width: 'العرض', depth: 'العمق', finish: 'مستوى التشطيب', finishes: { standard: 'عادي', good: 'جيد', premium: 'فاخر' }, facade: 'الواجهة', facades: { glass: 'زجاج', stone: 'حجر', fins: 'كاسرات' }, garden: 'حديقة السطح', gardenOn: 'نعم', gardenOff: 'لا',
    out: ['السعر التقريبي', 'مساحة البناء', 'مدة الإنجاز'], m2: 'م²', m: 'م', months: 'شهراً', schedule: 'الجدول', phases: { design: 'التصميم', ground: 'الأساس', frame: 'الهيكل', skin: 'الواجهة', finish: 'التشطيب' },
    note: 'أسعار افتراضية لهذا النموذج التجريبي، وليست عرض سعر.', send: 'اطلب سعراً دقيقاً', copy: 'نسخ الرابط', copied: 'تم النسخ', failed: 'النسخ غير متاح هنا', surprise: 'أرني مثالاً', replay: 'أعد البناء',
  },
  teams: {
    title: 'خمسة فرق وطاولة واحدة',
    list: [['استوديو التصميم', 'معماريون ومصممو داخل، يسألون كيف تعيش قبل أن يرسموا أين.'], ['الهندسة', 'الإنشاء والكهرباء والماء والهواء، نحلّها معاً لا واحداً بعد الآخر.'], ['الموقع', 'مديرو مواقع ومسّاحون وحرفيون، يوقّعون على كل طابق بأيديهم.'], ['رعاية العملاء', 'شخص واحد يعرف مشروعك ويتصل بك كل خميس.'], ['البحث', 'المواد والظل والطاقة، نختبرها بالحجم الحقيقي في ساحتنا.']],
  },
  news: {
    title: 'الأخبار', read: 'اقرأ', items: [
      ['library', 'مكتبة السطر تفتح شرفات القراءة', 'الفراغات بين القاعات الثلاث صارت أحب المقاعد إلى الزوار.', 'لم تكن في المخطط الأول أي شرفات. أدرنا القاعة الوسطى لنحمي شجرة قديمة، فظهر فراغان. وضعنا فيهما مقاعد، والقرّاء أكملوا الباقي.'],
      ['school', 'لماذا جاء الرواق قبل الصفوف', 'الظل أولاً: كيف حدد ممشى واحد مخطط مدرسة الواحة.', 'رسمنا طريق الطفل من البوابة إلى آخر صف، ثم أبقيناه كله في الظل. وكل ما بقي من المخطط وُضع حول ذلك الخط.'],
      ['tower', 'اختبرنا 1,360 كاسرة قبل تصنيع واحدة', 'ما الذي غيّره أسبوع من دراسات الشمس في برج المسار.', 'لكل كاسرة زاويتها. حرّكنا الشمس فوق النموذج ساعة بساعة، وأدرنا كل واحدة حتى بقيت المكاتب خلفها مضيئة دون وهج.'],
    ],
  },
  careers: {
    title: 'تعال وابنِ معنا', text: 'نوظّف من يهتم، ونعلّمه الباقي.', apply: 'قدّم الآن',
    jobs: [['مهندس معماري', 'استوديو التصميم', 'تستمتع بتفصيل 1:5 كما تستمتع بمخطط 1:500.'], ['مهندس موقع', 'الموقع', 'تقرأ المخططات جيداً، وتقرأ الناس أفضل.'], ['فنان تصوير ثلاثي الأبعاد', 'استوديو التصميم', 'تجعل المبنى حقيقياً قبل أن يوجد. أداتنا الأساسية بلندر.']],
  },
  questions: {
    title: 'قبل أن تسأل',
    list: [['هل أستطيع طلب التصميم فقط؟', 'نعم، ويمكنك التوقف بعد أي مرحلة والاحتفاظ بالمخططات.'], ['متى أعرف السعر؟', 'بعد مرحلة الفكرة، ويثبت قبل بدء البناء.'], ['هل ترمّمون المباني؟', 'نعم. نبدأ بمسح المبنى، ونخبرك بصراحة إن كان البناء الجديد أفضل.'], ['هل أستطيع زيارة الموقع؟', 'كل أسبوع مع مدير الموقع، والحذاء علينا.']],
  },
  contact: {
    title: 'أخبرنا ماذا تريد أن تبني', name: 'الاسم', email: 'البريد الإلكتروني', topic: 'الموضوع', topics: ['مبنى جديد', 'ترميم', 'وظيفة', 'شيء آخر'], message: 'الرسالة', send: 'تحقق من رسالتي', attached: 'بيتك', remove: 'إزالة',
    errors: { name: 'اكتب اسمك.', email: 'اكتب بريداً مثل name@example.com.', message: 'اكتب بضع كلمات عن مشروعك.' },
    done: 'كل الحقول مكتملة. هذا موقع تجريبي، لذلك لم يُرسل شيء.',
  },
  foot: 'طابق شركة متخيّلة. تصميم الواجهات والتجربة وصور بلندر: inasK0.', top: 'العودة إلى الأرضي',
};

export const content = { en, ar };
