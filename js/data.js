/* Demo data. Everything here is sample content; replace it from the dashboard. */
window.App = window.App || {};

App.seed = function () {
  const b = (ar, en) => ({ ar, en });
  const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); };

  const p = (id, deal, type, city, area, price, size, beds, baths, lat, lng, age, featured, title, address, desc, features) =>
    ({ id, deal, type, city, area, price, size, beds, baths, lat, lng, created: daysAgo(age), featured, title, address, desc, features,
       images: [], video: '', status: 'published' });

  const properties = [
    p('p01', 'sale', 'apartment', 'cairo', 'newcairo', 6850000, 185, 3, 3, 30.0215, 31.4710, 2, true,
      b('شقة بحري على حديقة في التجمع الخامس', 'North-facing flat over a garden, Fifth Settlement'),
      b('حي النرجس، التجمع الخامس', 'Al Narges, Fifth Settlement'),
      b('شقة في الدور الثالث بواجهة بحرية تطل على حديقة. الريسبشن ثلاث قطع، وغرفة النوم الرئيسية بحمام خاص. التشطيب كامل والتكييفات مركبة.', 'Third-floor flat facing north over a garden. The reception fits three seating areas and the main bedroom has its own bathroom. Fully finished, with air conditioning installed.'),
      ['elevator', 'parking', 'security', 'ac', 'balcony']),
    p('p02', 'rent', 'apartment', 'cairo', 'zamalek', 48000, 160, 2, 2, 30.0626, 31.2197, 5, true,
      b('شقة بسقف عالٍ وشرفة على النيل في الزمالك', 'High-ceilinged flat with a Nile balcony, Zamalek'),
      b('شارع أبو الفدا، الزمالك', 'Abu El Feda Street, Zamalek'),
      b('شقة مفروشة في عمارة قديمة مجددة، بأرضيات خشبية وشبابيك طويلة. الشرفة تطل على النيل مباشرة. الإيجار شهري والعقد سنة على الأقل.', 'Furnished flat in a restored older building, with timber floors and tall windows. The balcony looks straight onto the Nile. Monthly rent, one-year minimum contract.'),
      ['elevator', 'furnished', 'balcony', 'view', 'ac']),
    p('p03', 'sale', 'villa', 'giza', 'zayed', 21500000, 420, 5, 5, 30.0444, 30.9760, 8, true,
      b('فيلا مستقلة بحديقة ومسبح في الشيخ زايد', 'Detached villa with garden and pool, Sheikh Zayed'),
      b('الحي السادس عشر، الشيخ زايد', '16th District, Sheikh Zayed'),
      b('فيلا من دورين وروف داخل مجمع بحراسة. الحديقة تحيط بالمبنى من ثلاث جهات، والمسبح خلفي بعيد عن الشارع. فيها غرفة مربية ومدخل خدمة منفصل.', 'Two floors and a roof terrace inside a guarded compound. The garden wraps three sides and the pool sits behind the house, away from the street. Includes a nanny room and separate service entrance.'),
      ['garden', 'pool', 'parking', 'security', 'ac']),
    p('p04', 'sale', 'chalet', 'coast', 'sidiabdel', 9200000, 130, 3, 2, 30.9210, 28.7350, 3, true,
      b('شاليه صف أول على البحر في سيدي عبد الرحمن', 'Front-row sea chalet, Sidi Abdel Rahman'),
      b('الكيلو 129، الساحل الشمالي', 'Km 129, North Coast'),
      b('شاليه أرضي بحديقة صغيرة تفتح على الشاطئ. ثلاث غرف نوم وتراس مغطى يتسع لسفرة ثمانية أفراد. يسلم مفروشًا.', 'Ground-floor chalet whose small garden opens onto the beach. Three bedrooms and a covered terrace that seats eight. Sold furnished.'),
      ['view', 'garden', 'furnished', 'pool', 'security']),
    p('p05', 'rent', 'office', 'cairo', 'newcairo', 95000, 240, 0, 2, 30.0288, 31.4600, 11, false,
      b('مكتب إداري مجهز على شارع التسعين', 'Fitted office on 90th Street'),
      b('شارع التسعين الجنوبي، القاهرة الجديدة', 'South 90th Street, New Cairo'),
      b('مساحة مفتوحة مع غرفتي اجتماعات ومطبخ صغير. المبنى به مولد كهرباء وأربعة أماكن انتظار مخصصة للمكتب.', 'Open floor with two meeting rooms and a kitchenette. The building has a backup generator and four parking spaces reserved for the office.'),
      ['elevator', 'parking', 'security', 'ac']),
    p('p06', 'sale', 'apartment', 'alex', 'gleem', 5400000, 170, 3, 2, 31.2400, 29.9630, 14, false,
      b('شقة ترى البحر من الصالة في جليم', 'Flat with a sea view from the living room, Gleem'),
      b('شارع الجيش، جليم', 'El Geish Road, Gleem'),
      b('شقة في الدور السابع بواجهة على الكورنيش. الصالة وغرفتان ترى البحر، والمطبخ مجدد هذا العام.', 'Seventh-floor flat facing the Corniche. The living room and two bedrooms see the water, and the kitchen was redone this year.'),
      ['elevator', 'view', 'balcony']),
    p('p07', 'rent', 'villa', 'giza', 'october', 65000, 350, 4, 4, 29.9720, 30.9440, 6, false,
      b('فيلا عائلية هادئة في السادس من أكتوبر', 'Quiet family villa, 6th of October'),
      b('حي الأشجار، السادس من أكتوبر', 'Al Ashgar District, 6th of October'),
      b('فيلا متصلة من جهة واحدة، بحديقة أمامية وخلفية ومكان لسيارتين. قريبة من ثلاث مدارس دولية.', 'Semi-detached villa with front and back gardens and space for two cars. Close to three international schools.'),
      ['garden', 'parking', 'security', 'ac']),
    p('p08', 'sale', 'shop', 'cairo', 'nasr', 7800000, 95, 0, 1, 30.0600, 31.3400, 20, false,
      b('محل ناصية في مدينة نصر', 'Corner shop, Nasr City'),
      b('شارع عباس العقاد، مدينة نصر', 'Abbas El Akkad Street, Nasr City'),
      b('محل على ناصيتين بواجهة زجاجية طولها أحد عشر مترًا، ومخزن علوي. مناسب لمطعم أو معرض ملابس.', 'Corner unit with eleven metres of glazed frontage and a storage loft. Suits a restaurant or a clothing showroom.'),
      ['ac', 'security']),
    p('p09', 'rent', 'apartment', 'cairo', 'maadi', 32000, 145, 3, 2, 29.9600, 31.2570, 1, true,
      b('شقة وسط الأشجار في المعادي', 'Flat among the trees, Maadi'),
      b('شارع 9، المعادي', 'Road 9, Maadi'),
      b('شقة في الدور الثاني بشارع هادئ على بعد خمس دقائق سيرًا من المترو. نصف مفروشة، والحيوانات الأليفة مسموحة.', 'Second-floor flat on a quiet street, five minutes on foot from the metro. Part furnished, and pets are welcome.'),
      ['balcony', 'ac', 'parking']),
    p('p10', 'sale', 'apartment', 'giza', 'october', 2950000, 120, 2, 1, 29.9660, 30.9270, 17, false,
      b('شقة أولى للمتزوجين حديثًا في أكتوبر', 'Good first flat, 6th of October'),
      b('الحي السابع، السادس من أكتوبر', '7th District, 6th of October'),
      b('شقة نصف تشطيب في الدور الأول، تُسلَّم فورًا. يمكن سداد أربعين بالمئة مقدمًا والباقي على خمس سنوات.', 'Semi-finished first-floor flat, ready to hand over now. Pay forty percent up front and the rest over five years.'),
      ['elevator', 'security']),
    p('p11', 'rent', 'chalet', 'coast', 'alamein', 120000, 110, 2, 2, 30.8480, 28.9540, 9, false,
      b('شاليه للإيجار الصيفي في العلمين', 'Summer-let chalet, New Alamein'),
      b('المدينة التراثية، العلمين الجديدة', 'Heritage Area, New Alamein'),
      b('شاليه مفروش بالكامل على بحيرة صناعية، والشاطئ على بعد أربع دقائق سيرًا. السعر للشهر في موسم الصيف.', 'Fully furnished chalet on a lagoon, four minutes on foot from the beach. The price is per month in summer season.'),
      ['furnished', 'view', 'pool', 'ac']),
    p('p12', 'rent', 'apartment', 'alex', 'smouha', 14000, 125, 2, 1, 31.2150, 29.9440, 4, false,
      b('شقة قريبة من نادي سموحة', 'Flat near Smouha Club'),
      b('شارع فوزي معاذ، سموحة', 'Fawzy Moaz Street, Smouha'),
      b('شقة بتشطيب جديد في الدور الرابع، قريبة من النادي والمستشفيات. غير مفروشة والمطبخ مركب.', 'Newly finished fourth-floor flat close to the club and hospitals. Unfurnished, with a fitted kitchen.'),
      ['elevator', 'balcony'])
  ];

  return {
    version: 1,
    settings: {
      name: b('عتبة العقارية', 'Ataba Homes'),
      phone: '+20 100 000 0000', whatsapp: '201000000000', email: 'hello@example.com',
      address: b('شارع التسعين، القاهرة الجديدة', '90th Street, New Cairo'),
      hours: b('السبت إلى الخميس، من 10 صباحًا حتى 7 مساءً', 'Saturday to Thursday, 10 am to 7 pm'),
      facebook: 'https://facebook.com', instagram: 'https://instagram.com'
    },
    types: [
      { id: 'apartment', name: b('شقة', 'Apartment') }, { id: 'villa', name: b('فيلا', 'Villa') },
      { id: 'chalet', name: b('شاليه', 'Chalet') }, { id: 'office', name: b('مكتب', 'Office') },
      { id: 'shop', name: b('محل تجاري', 'Shop') }
    ],
    cities: [
      { id: 'cairo', name: b('القاهرة', 'Cairo'), areas: [
        { id: 'newcairo', name: b('القاهرة الجديدة', 'New Cairo') }, { id: 'zamalek', name: b('الزمالك', 'Zamalek') },
        { id: 'maadi', name: b('المعادي', 'Maadi') }, { id: 'nasr', name: b('مدينة نصر', 'Nasr City') }] },
      { id: 'giza', name: b('الجيزة', 'Giza'), areas: [
        { id: 'zayed', name: b('الشيخ زايد', 'Sheikh Zayed') }, { id: 'october', name: b('السادس من أكتوبر', '6th of October') }] },
      { id: 'alex', name: b('الإسكندرية', 'Alexandria'), areas: [
        { id: 'gleem', name: b('جليم', 'Gleem') }, { id: 'smouha', name: b('سموحة', 'Smouha') }] },
      { id: 'coast', name: b('الساحل الشمالي', 'North Coast'), areas: [
        { id: 'sidiabdel', name: b('سيدي عبد الرحمن', 'Sidi Abdel Rahman') }, { id: 'alamein', name: b('العلمين الجديدة', 'New Alamein') }] }
    ],
    properties,
    requests: [
      { id: 'r1', kind: 'viewing', propertyId: 'p02', name: 'عميل تجريبي 1', phone: '01000000001', date: '', message: 'أفضل المعاينة بعد الخامسة مساءً.', status: 'new', created: daysAgo(1) },
      { id: 'r2', kind: 'viewing', propertyId: 'p03', name: 'عميل تجريبي 2', phone: '01000000002', date: '', message: '', status: 'contacted', created: daysAgo(3) },
      { id: 'r3', kind: 'contact', propertyId: '', name: 'عميل تجريبي 3', phone: '01000000003', date: '', message: 'أريد عرض شقتي للبيع، ما الخطوات؟', status: 'closed', created: daysAgo(6) }
    ],
    pages: {
      hero: { title: b('ابحث عن بيتك، وستُضاء نوافذه', 'Describe your home and watch its windows light up'),
              text: b('كل مبنى في هذا الشارع عقار معروض لدينا. حدّد ما يناسبك، والمضيء منها هو المطابق.', 'Every building on this street is one of our listings. Set what suits you; the lit ones match.') },
      about: b('عتبة شركة وساطة عقارية تعمل في القاهرة والجيزة والإسكندرية والساحل الشمالي. نزور كل عقار بأنفسنا قبل عرضه، ونكتب ما رأيناه كما هو: المميزات والعيوب.\n\nيرافقك مستشار واحد من أول مكالمة حتى استلام المفتاح، فلا تعيد شرح طلبك في كل مرة. ونراجع معك أوراق الملكية قبل دفع أي مبلغ.',
               'Ataba is a property agency working across Cairo, Giza, Alexandria and the North Coast. We visit every property before listing it and write down what we saw, good and bad.\n\nOne adviser stays with you from the first call until you hold the key, so you never explain your needs twice. We go through the ownership papers with you before you pay anything.'),
      services: [
        { title: b('بيع عقارك', 'Selling your property'), text: b('نقيّم العقار بمقارنته بصفقات قريبة، ونصوّره ونعرضه، ونرتب المعاينات في مواعيد تناسبك.', 'We price it against nearby sales, photograph and list it, and arrange viewings at times that suit you.') },
        { title: b('البحث نيابة عنك', 'Searching for you'), text: b('أخبرنا بميزانيتك وما لا يمكنك التنازل عنه، ونرسل لك قائمة قصيرة بعد أن نعاينها.', 'Tell us your budget and your must-haves, and we send a shortlist we have already visited.') },
        { title: b('إدارة الإيجار', 'Letting management'), text: b('نختار المستأجر ونحصّل الإيجار ونتابع الصيانة، ونرسل لك كشف حساب كل شهر.', 'We find the tenant, collect rent and handle repairs, then send you a statement each month.') },
        { title: b('مراجعة الأوراق', 'Paperwork review'), text: b('يراجع محامٍ مستندات الملكية والعقد قبل التوقيع، ويشرح لك كل بند.', 'A lawyer checks the title documents and contract before you sign, and explains each clause.') }
      ],
      faq: [
        { title: b('هل المعاينة مجانية؟', 'Are viewings free?'), text: b('نعم. تعاين أي عدد من العقارات دون رسوم ودون التزام.', 'Yes. See as many properties as you like, with no fee and no commitment.') },
        { title: b('كم عمولة الشركة؟', 'What is your commission?'), text: b('تختلف العمولة حسب نوع الصفقة، ونكتبها لك بوضوح قبل أول معاينة.', 'It depends on the type of deal. We give it to you in writing before the first viewing.') },
        { title: b('هل يمكن الشراء بالتقسيط؟', 'Can I pay in instalments?'), text: b('بعض الملاك يقبلون التقسيط. ستجد ذلك في وصف العقار، أو اسألنا عنه.', 'Some owners accept instalments. The listing says so, or you can ask us.') },
        { title: b('كيف أعرض عقاري لديكم؟', 'How do I list my property?'), text: b('أرسل لنا رسالة من صفحة التواصل، ونتصل بك لتحديد موعد زيارة وتقييم.', 'Send a message from the contact page and we will call to arrange a visit and valuation.') }
      ],
      reviews: [
        { title: b('مشترية شقة في المعادي', 'Bought a flat in Maadi'), text: b('قالوا لي عن مشكلة السباكة قبل أن أسأل. هذا ما جعلني أكمل معهم.', 'They told me about the plumbing before I asked. That is why I stayed with them.') },
        { title: b('مالك فيلا في الشيخ زايد', 'Villa owner in Sheikh Zayed'), text: b('كشف الحساب يصلني أول كل شهر، ولم أحتج إلى الاتصال مرة واحدة.', 'The statement arrives on the first of the month. I have never had to chase it.') },
        { title: b('مستأجر في الزمالك', 'Tenant in Zamalek'), text: b('عاينت ثلاث شقق فقط، والثالثة كانت المطلوبة.', 'I only saw three flats. The third was the one.') }
      ],
      privacy: b('هذه نسخة تجريبية. كل ما تكتبه في النماذج يُحفظ داخل متصفحك على هذا الجهاز فقط، ولا يُرسل إلى أي خادم.\n\nيمكنك مسح هذه البيانات من لوحة التحكم عبر «استعادة البيانات التجريبية»، أو بمسح بيانات الموقع من إعدادات المتصفح.\n\nتُحمَّل الخرائط من OpenStreetMap والخطوط من Google Fonts، وقد تسجل هاتان الخدمتان عنوان الإنترنت الخاص بك عند التحميل.',
                 'This is a demo. Anything you type in a form is kept in your own browser on this device and is not sent to a server.\n\nYou can clear it from the dashboard with “Restore demo data”, or by clearing site data in your browser settings.\n\nMaps load from OpenStreetMap and fonts from Google Fonts. Those services may record your IP address when they load.')
    }
  };
};

App.features = {
  elevator: ['مصعد', 'Lift'], parking: ['موقف سيارات', 'Parking'], security: ['حراسة', 'Security'],
  ac: ['تكييف', 'Air conditioning'], balcony: ['شرفة', 'Balcony'], garden: ['حديقة', 'Garden'],
  pool: ['مسبح', 'Pool'], furnished: ['مفروش', 'Furnished'], view: ['إطلالة مفتوحة', 'Open view']
};
