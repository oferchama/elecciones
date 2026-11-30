/* La Moncloa: what they say on social media, in English.
 * Same keys and structure as the Spanish text in social.js; loaded only when the game runs in English.
 * All names, accounts and outlets are made up.
 */
(function (G) {
  'use strict';
  if (G.LANG !== 'en') return;

  const CAST = {
    pensioners: [
      { name: 'Encarna Molina', handle: 'laencarna_', bio: 'Retired. Four grandchildren. I read every newspaper cover to cover each morning.' },
      { name: 'Paco Herrero', handle: 'pacoherrero_jub', bio: 'Retired railwayman. Pétanque and opinions.' },
    ],
    youth: [
      { name: 'Nerea G.', handle: 'nerea_noduerme', bio: '23. Two master\'s degrees and an internship.' },
      { name: 'Álex Prieto', handle: 'alexprieto_', bio: 'Student. Living with my parents until further notice.' },
    ],
    parents: [{ name: 'Raquel Soto', handle: 'raquelymasraquel', bio: 'Mum of two. Expert-level family logistics.' }],
    workers: [{ name: 'Juanma Ortega', handle: 'juanma_turnonoche', bio: 'Union rep. Night shift at the factory.' }],
    unemployed: [{ name: 'Sergio Lara', handle: 'sergio_buscacurro', bio: 'Out of work. I send CVs the way other people buy lottery tickets.' }],
    lowIncome: [{ name: 'Toñi Fernández', handle: 'toni_finde', bio: 'Cleaner. Making it to the end of the month is my cardio.' }],
    selfEmployed: [{ name: 'Rubén Calvo', handle: 'rubencalvo_fontanero', bio: 'Self-employed plumber. I am my own boss and I exploit myself.' }],
    wealthy: [{ name: 'Íñigo de la Vega', handle: 'inversor_tranquilo', bio: 'Investor. Liberal. Padel on Sundays.' }],
    publicSector: [{ name: 'Pilar Díez', handle: 'pilar_funcionaria', bio: 'Civil servant. Yes, we do work.' }],
    farmers: [{ name: 'Antonio Jiménez', handle: 'antonio_olivar', bio: 'Olive grower. The countryside never gives up.' }],
    rural: [{ name: 'Maite Sanz', handle: 'maite_desdelpueblo', bio: 'From a village of 60 people. One bar of signal.' }],
    catholics: [{ name: 'Fernando Alcalá', handle: 'fer_alcala', bio: 'Catholic, father of five. I speak my mind.' }],
    secular: [{ name: 'Clara Benet', handle: 'clarabenet', bio: 'Philosophy teacher. Textbook progressive and proud of it.' }],
    environmentalists: [{ name: 'Lola Verdú', handle: 'lolaverdu_bici', bio: 'There is no planet B. Bike, allotment and righteous anger.' }],
    feminists: [{ name: 'Ana Quintana', handle: 'anaquintana_', bio: 'Lawyer. Feminist. Not one step back.' }],
    patriots: [{ name: 'Manolo Cortés', handle: 'manolo_patria', bio: 'Spain 🇪🇸 Proud of my land and my flag.' }],
    catalanNat: [{ name: 'Marc Soler', handle: 'marcsoler_cat', bio: 'Pro-independence. Bon dia i bona sort.' }],
    basqueNat: [{ name: 'Ane Urrutia', handle: 'aneurrutia', bio: 'Basque speaker. Kaixo!' }],
    immigrants: [{ name: 'Wilson Castro', handle: 'wilson_vallekas', bio: 'I arrived nine years ago. Now I am from here.' }],
    tenants: [{ name: 'Marta Gil', handle: 'marta_alquila', bio: 'Renter. My flat has a lovely view of another wall.' }],
    tourismWorkers: [{ name: 'Kevin Ramos', handle: 'kevin_camarero', bio: 'Waiter on the coast. High season all year round.' }],
    bullfighting: [{ name: 'Rafael Romero', handle: 'rafa_tendido7', bio: 'Bullfighting fan. Stand 7, heart and soul.' }],
  };
  const EXTRAS = {
    cunado: { name: 'Luismi', handle: 'elcunadoquelosabe', bio: 'Professional know-it-all brother-in-law. I saw it coming.' },
    abuela: { name: 'Auntie Puri', handle: 'tiapuri_opina', bio: 'I\'m 81 and I have social media. Be afraid.' },
    teacher: { name: 'Mr Javi', handle: 'profejavi_', bio: 'Secondary school teacher. I mark exams and posts.' },
    nurse: { name: 'Bea the Nurse', handle: 'bea_urgencias', bio: 'A&E nurse. 12-hour shifts.' },
    doctor: { name: 'Dr Ruiz', handle: 'drruiz_familia', bio: 'Family doctor. 50 patients a day.' },
    student: { name: 'Hugo M.', handle: 'hugo_selectividad', bio: 'Studying. Allegedly.' },
  };
  const POLS = {
    UC: { name: 'Mercedes Arranz', handle: 'MercedesArranz', bio: 'Leader of Unión Conservadora.' },
    PSD: { name: 'Álvaro Medina', handle: 'AlvaroMedinaPSD', bio: 'Leader of the Partido Socialdemócrata.' },
    VP: { name: 'Gonzalo Valdivieso', handle: 'GValdivieso', bio: 'President of Voz Patriótica. 🇪🇸' },
    IP: { name: 'Lucía Ferrándiz', handle: 'luciaferrandiz', bio: 'Spokesperson for Izquierda Plural.' },
    CC: { name: 'Borja Salinas', handle: 'borjasalinas', bio: 'Centro Cívico. Neither red nor blue.' },
    EC: { name: 'Núria Casals', handle: 'nuriacasals', bio: 'Esquerra Catalana in Congress.' },
    CL: { name: 'Pere Vilaró', handle: 'perevilaro', bio: 'Catalunya Lliure.' },
    PV: { name: 'Mikel Arrieta', handle: 'mikelarrieta', bio: 'Partido Vasco.' },
    EA: { name: 'Iker Goikoetxea', handle: 'ikergoiko', bio: 'Ezker Abertzalea.' },
    BG: { name: 'Uxía Pereiro', handle: 'uxiapereiro', bio: 'Bloque Galego.' },
    UCan: { name: 'Dácil Hernández', handle: 'dacilhernandez', bio: 'Unión Canaria.' },
    UFN: { name: 'Fermín Goñi', handle: 'ferminfgoni', bio: 'Unión Foral Navarra. Navarrese, with our own charter, and Spanish.' },
    AeP: { name: 'Rocío Montero', handle: 'rociomontero_aep', bio: 'Andalucía en Pie. From the south, without asking permission.' },
    CV: { name: 'Joan Ferrer', handle: 'joanferrer_cv', bio: 'Coalició Valenciana in Congress.' },
  };
  const PARTY_VOICE = {
    PSD: {
      no: ['{pol} sets the country back decades. {pres} governs at the dictation of the far right.',
        'Today {pres} decided to {verb} {pol}. The usual people will pay: workers, the young and pensioners.',
        'With {pol}, the {pres} government makes it clear who it governs for. We will be on the other side.'],
      yes: ['We started {pol}. Good that {pres} did not tear it down.',
        'We support {pol}. If only it were the rule and not the exception in this government.'],
    },
    UC: {
      no: ['Another bright idea from the {pres} government: {pol}. Spain needs a serious government, not a permanent experiment.',
        'Families will pay for {pol}. We are saying it today so nobody can say tomorrow that we didn\'t warn them.',
        'With {pol}, {presS} is governing by headline again. When you want to talk about serious things, we are here.'],
      yes: ['We welcome {pres} finally doing what we have proposed for years: {pol}. Late, but here it is.',
        '{pol} is good news. Shame it took so many months for the government to copy us.'],
    },
    VP: {
      no: ['{pol}! While decent Spaniards foot the bill, {pres} gambles with their future. They will not silence us. 🇪🇸',
        '{pol} is exactly what we expected from this government. Spain deserves better. See you at the ballot box.',
        'Today {pres} decided to {verb} {pol}. Who knows about tomorrow. The only constant: hard-working Spain always loses.'],
      yes: ['Even a stopped clock is right twice a day. {pol}: we proposed it first. You\'re welcome, Spain. 🇪🇸',
        'Welcome, {pol}. If {pres} wants to keep copying our manifesto, we have more pages.'],
    },
    IP: {
      no: ['{pol}. Governing for the usual suspects again. People will not forget this.',
        '{pol} was not in any manifesto I remember. Not like this, {pres}. Not like this.',
        'They promised you a brave government and brought you {pol}. We will stay on the streets.'],
      yes: ['{pol} is a step, but it falls short. Without pressure from the streets this would never have happened. We keep going.',
        'Yes, we support {pol}. And yes, we will keep demanding much more. Both at once.'],
    },
    CC: {
      no: ['Neither red nor blue: common sense. And {pol} has none. Here\'s why, in a thread 🧵👇',
        'I read {pol} three times to check I had misunderstood. I had not. #CommonSense'],
      yes: ['Good call on {pol}. When the government does something sensible, we say so. Simple as that. #CommonSense',
        '{pol} is a step in the right direction. Nobody else will admit it, so I will.'],
    },
  };
  const REGIONAL_VOICE = {
    no: ['In {region} we view {pol} with great concern. We are taking note for the next vote.',
      '{pol} proves once again that Madrid understands nothing. Our votes have a price, and this is not it.'],
    yes: ['{pol} is the fruit of our work in Congress. Not even a thank-you, but fine.',
      'A step forward with {pol}. We wrung it out of them, let that be clear.'],
  };
  const PARTY_REGION = { EC: 'Catalonia', CL: 'Catalonia', PV: 'the Basque Country', EA: 'Euskal Herria', BG: 'Galicia', UCan: 'the Canaries', UFN: 'Navarre', AeP: 'Andalusia', CV: 'Valencia' };
  const MEDIA = {
    diario: { name: 'El Diario Nacional', handle: 'diarionacional', bio: 'News since 1978.', media: true },
    cronica: { name: 'Crónica Exprés', handle: 'cronicaexpres', bio: 'What nobody tells you. Until now.', media: true },
    trinchera: { name: 'La Trinchera Digital', handle: 'latrinchera_', bio: 'Journalism without hang-ups.', media: true },
    altavoz: { name: 'El Altavoz', handle: 'elaltavoz_', bio: 'A voice for the voiceless.', media: true },
    nocturno: { name: 'El Nocturno', handle: 'elnocturno_', bio: 'Fake news, but only a little. Satire.', media: true, satire: true },
    sondeos: { name: 'Sondeos Iberia', handle: 'sondeosiberia', bio: 'Polls and elections.', media: true },
    meteo: { name: 'Meteo Ibérica', handle: 'meteoiberica', bio: 'The weather, no drama. Well, some.', media: true },
    economista: { name: 'Economía en Vena', handle: 'economiaenvena', bio: 'Charts, threads and coffee.', media: false },
    boletin: { name: 'Gazette Bot', handle: 'bot_boletin', bio: 'I post what appears in the Official Gazette. I am a bot.', media: false, bot: true },
  };

  const POLICY = {
    housingPlan: {
      up: [['youth', 'Housing plan: 250,000 flats a year, they say. I\'d settle for getting one. And being able to afford it.'],
        ['economista', 'A million homes in four years. Thread on how many cranes that takes 🧵 (spoiler: all of them)']],
      down: [['tenants', 'They cut the housing plan. The million flats stay a scale model.']],
    },
    squatting: { up: [['pensioners', 'Finally a law against squatters. My neighbour was scared to go to the village for the summer.'], ['secular', 'Anti-squatting law. There are far more empty flats than squatted ones, but a headline is a headline.']] },
    remigration: {
      up: [['immigrants', 'Remigration, they call it. I have paid into the system here for ten years. Where exactly are they "remigrating" me to?'], ['patriots', 'Finally. If you come here to commit crimes, you go home. Not one step back. 🇪🇸']],
      down: [['patriots', 'They are slowing down the deportations. They promised an iron fist and gave us a velvet glove.']],
    },
    nationalPreference: { up: [['immigrants', 'National preference. I pay the same taxes as my neighbour, but I go to the back of the waiting list. Very European.'], ['patriots', 'Spaniards first. As simple as that.']] },
    zeroQuota: { up: [['selfEmployed', 'Zero fee to get started. If they\'d done this five years ago, maybe I wouldn\'t have shut up shop twice.']] },
    unionSubsidies: { down: [['workers', 'They are cutting the unions. Let\'s see who negotiates my contract next time.'], ['patriots', 'No more union seafood banquets on the public purse.']] },
    publicAgencies: { down: [['selfEmployed', 'They are closing the quangos. About time: I pay my fees and they had advisers for the advisers.'], ['publicSector', 'They are cutting agencies. Nobody says who is going to do that work now.']] },
    repeatOffenders: { up: [['pensioners', 'Prison for repeat offenders. The man who snatched my handbag three times was known to the whole neighbourhood.']] },
    parentalPin: { up: [['catholics', 'Parental veto. I will raise my own children, thank you.'], ['teacher', 'Parental veto. Now I need three permission slips to explain how plants reproduce.']] },
    burkaBan: { up: [['patriots', 'Burqa banned. In Spain you show your face.'], ['feminists', 'Banning the burqa by fining the women who wear it. A curious way to set them free.']] },
    judicialReform: { up: [['cunado', 'Judges electing judges. I propose brothers-in-law electing brothers-in-law.']] },
    originHiring: { up: [['farmers', 'Hiring in countries of origin. At last I can plan the strawberry harvest without praying.']] },
    incomeTax: {
      up: [['wealthy', 'My income tax just went up. I\'ll do what everyone in my position does: complain online and carry on.'],
        ['selfEmployed', 'Income tax is up. My accountant called just to say "sorry". Didn\'t even say hello.']],
      down: [['workers', 'Income tax is down and I\'m already doing the maths: one more coffee a month. Well, half.'],
        ['publicSector', 'Income tax cut. Lovely. And hospitals and schools are paid for with… good wishes?']],
    },
    vat: {
      up: [['lowIncome', 'VAT is up. The supermarket was already a risky sport; now it\'s an extreme one.'],
        ['selfEmployed', 'VAT rise. Now I get to explain to every single customer that I didn\'t raise the bill. One by one.']],
      down: [['parents', 'VAT is down and my shopping trolley cost the same. One of those economic mysteries nobody explains to me.']],
    },
    corpTax: {
      up: [['cronica', 'Big business "very worried" about the corporation tax rise. We are extremely worried for them.']],
      down: [['altavoz', 'The government cuts corporation tax. Boardrooms celebrate in moderation: just one bottle each.']],
    },
    wealthTax: {
      up: [['wealthy', 'I hear the weather in Portugal is lovely all year round. Just saying.']],
      down: [['secular', 'They\'re cutting the tax on people with three houses. Those of us with none, carry on.']],
    },
    inheritanceTax: {
      up: [['pensioners', 'I spent my life saving to leave something to my grandchildren and now the taxman wants it too.']],
      down: [['catholics', 'At last inheriting is not a punishment. My parents earned that, not the state.']],
    },
    fuelTax: {
      up: [['farmers', 'Diesel is up. My tractor drinks more than I do at the village fiesta, and that\'s saying something.'],
        ['rural', 'Pricier petrol. The bus comes to my village twice a week and the doctor is 40 km away. But sure, I\'ll take the bike.']],
      down: [['environmentalists', 'They cut fuel duty. The planet is thrilled. Joking: the planet is in a terrible state.']],
    },
    sinTax: {
      up: [['cunado', 'Tobacco and alcohol are up. I don\'t smoke, but this is an attack on freedom. Pass me the lighter.']],
      down: [['doctor', 'They cut tobacco duty. My lung clinic thanks you for the regular customers.']],
    },
    touristTax: {
      up: [['tourismWorkers', 'Tourist tax: the tourist pays two euros more and I explain three times that I don\'t keep them.']],
      down: [['tenants', 'They scrapped the tourist tax. My neighbourhood was already a theme park; now it\'s a free one.']],
    },
    windfallTax: { up: [['cronica', 'Power companies outraged by the new windfall tax. Beware: they might raise your bills. Oh wait, they already did.']] },
    carbonTax: { up: [['farmers', 'Carbon tax. Let them come and explain emissions to my cows.']] },
    minWage: {
      up: [['workers', 'The minimum wage is up. My colleague cried in the changing room. With joy, for once.'],
        ['selfEmployed', 'Minimum wage rise. I\'m happy for my lads, honestly. Now somebody tell me how I pay for it.']],
      down: [['lowIncome', 'They froze the minimum wage. Rent, electricity and the supermarket didn\'t get the memo and keep going up.']],
    },
    workWeek: {
      up: [['youth', 'Shorter working week. At last I can do normal-people things, like see daylight on a Tuesday.'],
        ['selfEmployed', 'Shorter hours? The self-employed keep the usual ones: from 7 until we drop.']],
      down: [['workers', 'Longer hours. My daughter asks if I live here or just come to sleep. Even I don\'t know.']],
    },
    labourProtection: {
      down: [['workers', 'They made firing cheaper. At the factory there are already bets on who goes first.']],
      up: [['selfEmployed', 'More job protection. Great. Hiring someone was already harder than assembling Swedish furniture.']],
    },
    pensions: {
      up: [['pensioners', 'My pension went up. My grandson says I\'m an "investor" now. I think he means I buy him churros.'],
        ['youth', 'Pensions are up. Happy for my grandparents, seriously. I suspect I\'ll get mine as a hug.']],
      down: [['pensioners', 'They froze pensions. Forty-two years of contributions for this. I\'m putting on my tracksuit and taking to the streets.']],
    },
    retirementAge: {
      up: [['workers', 'They raised the retirement age. I might as well order the rocking chair and use it at work.']],
      down: [['youth', 'Earlier retirement. Nice touch for those already there. For those of us coming after, maybe some other time.']],
    },
    unemploymentBenefit: {
      up: [['unemployed', 'Better unemployment benefit. At last I don\'t have to choose between the electricity bill and a hot meal. Both at once, like the rich.']],
      down: [['unemployed', 'They cut unemployment benefit to "incentivise" me to look for work. I am looking. What I can\'t find is the work.']],
    },
    minimumIncome: {
      up: [['lowIncome', 'The minimum income is up. For many it\'s not a luxury: it\'s the difference between getting by and not.']],
      down: [['cunado', 'They\'re cutting the handouts. I\'ve always said so. Do I get any benefits myself? That\'s beside the point.']],
    },
    childBenefit: { up: [['parents', 'Child benefit. With two kids that\'s… a pair of trainers each. They outgrow them in three months, but still.']] },
    parentalLeave: { up: [['parents', 'Longer parental leave. My baby doesn\'t know it yet, but he just won a few extra weeks of dad.']] },
    childcare: { up: [['parents', 'Free nurseries. I worked out how much I\'ll save and had to sit down.']] },
    healthcare: {
      up: [['nurse', 'More money for public healthcare. I\'ll believe it when I see one more colleague on my shift, but today I\'ll let myself hope.']],
      down: [['doctor', 'Healthcare cuts. I could see 50 patients a day. Now 60. Next, by telepathy.']],
    },
    healthOutsourcing: { up: [['nurse', 'More contracts with private hospitals. Meanwhile, on my ward, no beds. These things happen.']] },
    education: {
      up: [['teacher', 'More investment in education. Maybe this year the classroom heating will work before March.']],
      down: [['teacher', 'Education cuts. 34 in a class. I\'ll learn their names by June, maybe.']],
    },
    grants: { up: [['student', 'Student grants are up. My mum cried. So did I, because now I have to pass.']] },
    dentalCare: { up: [['pensioners', 'Dentists on the public health service. At my age, being able to chew a steak is practically a manifesto.']] },
    publicTransport: {
      up: [['youth', 'Cheaper travel pass. I save just enough for one fancy coffee a month. Life-changing.']],
      down: [['workers', 'Public transport cuts. The 6:40 train was already packed; now we\'ll hang off the side like in the movies.']],
    },
    infrastructureInv: { up: [['rural', 'They announce investment in rail and roads. My village is still waiting for the train they promised when I was little.']] },
    broadband: { up: [['rural', 'Fibre for the villages! This post went through first time. Historic.']] },
    police: {
      up: [['trinchera', 'Finally more officers on the streets. Better late than never.']],
      down: [['patriots', 'Cuts to the police and the Guardia Civil. Then don\'t act surprised.']],
    },
    securityLaw: {
      up: [['secular', 'They\'re tightening the public security law. To complain about it, do I need written permission?']],
      down: [['patriots', 'They\'re softening the security law. Free-for-all, gentlemen.']],
    },
    antiCorruption: { up: [['cunado', 'More resources against corruption. Let\'s see how many of the people who voted for it end up under investigation.']] },
    defence: {
      up: [['altavoz', 'More money for defence. For housing there is "no room". For tanks, there is.']],
      down: [['patriots', 'Defence cuts. Our armed forces deserve more. Much more.']],
    },
    borderControl: {
      up: [['immigrants', 'Tougher borders. I crossed with a suitcase and a lot of dreams. Today I pay taxes. Think about it a little.']],
      down: [['patriots', 'They\'re easing border control. Seriously, can nobody see what\'s coming?']],
    },
    regularisation: {
      up: [['immigrants', 'Regularisation. My cousin has worked cash-in-hand on farms for five years. Tomorrow, at last, he\'ll have papers. 🙏'],
        ['patriots', 'Mass regularisation. Textbook pull factor. Then come the tears.']],
      down: [['immigrants', 'They stopped the regularisation. My cousin is invisible again. Again.']],
    },
    cannabis: {
      up: [['cunado', 'They legalised cannabis. I don\'t smoke, but I know a friend of a friend who is very happy.'],
        ['catholics', 'Cannabis legalised. What an example for our children. How sad.']],
      down: [['youth', 'Cannabis is banned again. People will keep smoking, just without a receipt. Bravo.']],
    },
    monarchy: {
      up: [['secular', 'More money for the Royal Household. My local clinic closes in the afternoons, but hey, priorities.']],
      down: [['patriots', 'Cuts to the Royal Household. First the Crown, and then what?']],
    },
    catalanFiscal: {
      up: [['catalanNat', 'A special funding deal. It\'s not independence, but today we toast with cava. 🥂'],
        ['patriots', 'Privileges for Catalonia. The rest of us pay. Equality among Spaniards, they said.']],
    },
    dialogue: {
      up: [['catalanNat', 'Dialogue table. Talking is always better than not talking. We\'ll see if anyone listens.']],
      down: [['catalanNat', 'Dialogue is over. Well, it never quite started.']],
    },
    languages: {
      up: [['basqueNat', 'More support for co-official languages. Eskerrik asko! Maybe Congress will finally understand each other. Or not.'],
        ['patriots', 'Earpieces in Congress. We pay interpreters so people who speak the same language can understand each other.']],
    },
    recentralisation: {
      up: [['catalanNat', 'Recentralisation. Thanks, Madrid: you\'ve made more separatists in a week than we did in ten years.'],
        ['patriots', 'Finally, a firm hand. One nation, one law.']],
      down: [['patriots', 'Article 155 is over. They\'ll be back at it, you\'ll see.']],
    },
    selfDetermination: {
      up: [['catalanNat', 'An agreed referendum. I\'ve waited years for this. I can\'t believe it. I believe it. I can\'t believe it. 🗳️'],
        ['trinchera', 'The government agrees to a referendum. Spain, for sale for a handful of votes.']],
    },
    ruralPlan: { up: [['rural', 'A plan against depopulation. If they bring a doctor and a cash machine, I\'ll marry the minister. For the record.']] },
    nuclearPhaseout: {
      up: [['environmentalists', 'Nuclear phase-out. A brave step. Now renewables at full blast, let\'s not forget.'],
        ['economista', 'The nuclear plants are closing. Thread on what happens to your power bill when the wind doesn\'t blow 🧵 (spoiler: it goes up)']],
      down: [['environmentalists', 'They\'re extending the nuclear plants. A legacy for our great-great-grandchildren. You\'re welcome, kids.']],
    },
    renewableSubsidy: { up: [['environmentalists', 'More renewables. Today I hugged a wind turbine. Metaphorically. Well, not entirely.']] },
    lowEmissionZones: {
      up: [['rural', 'Low-emission zones. Great if you live in the centre. I drive in from the village in a 2004 car. What do I do, come by donkey?'],
        ['environmentalists', 'Low-emission zones. My asthma thanks you. The diesel crowd, not so much.']],
    },
    tolls: { up: [['selfEmployed', 'Motorway tolls. My van and I send our regards from the old road, at 80, behind a lorry.']] },
    irrigationLimits: { up: [['farmers', 'Irrigation limits. No water, no farming; no farming, no food. It isn\'t that hard.']] },
    wildfirePrevention: { up: [['rural', 'More money for wildfire prevention. Forests are cleared in winter, not put out in August. At last someone gets it.']] },
    publicHousing: {
      up: [['tenants', 'More public housing. I\'m signing up for the list. I\'ll get a flat when I retire, but hey, something to look forward to.']],
      down: [['tenants', 'Cuts to public housing. I\'ll keep flat-sharing at 38. Like an eternal Erasmus, minus the parties.']],
    },
    rentControl: {
      up: [['tenants', 'Rents are capped. My landlord texted "we need to talk". Never has a message scared me so much.'],
        ['wealthy', 'Rent control. My beach flat will be off the market before the end of the day. Saw it coming.']],
      down: [['tenants', 'They lifted the rent cap. My landlord already sent me a four-minute voice note. I\'ll listen sitting down.']],
    },
    touristFlats: {
      up: [['tenants', 'Limits on tourist flats. Maybe my neighbour will stop being a different wheelie suitcase every Friday.']],
      down: [['tourismWorkers', 'Free-for-all for tourist flats. I work in the centre and live an hour away. Progress.']],
    },
    goldenVisa: { down: [['altavoz', 'Goodbye golden visa. Buying a villa no longer gets you a passport. Hard times for some.']] },
    firstHome: { up: [['youth', 'Guarantees for first-time buyers. Now all I need is a home. And a salary. And luck.']] },
    emptyHomesTax: { up: [['wealthy', 'Empty homes tax. My aunt\'s flat is "empty" because she only goes two weeks a year. Just so they know.']] },
    genderEquality: {
      up: [['feminists', 'More resources against gender violence. Every euro here saves lives. Simple as that.']],
      down: [['feminists', 'Cuts to equality. Noted. See you on 8 March.']],
    },
    churchFunding: {
      up: [['secular', 'More money for the Church. A non-denominational state, they told us at school.']],
      down: [['catholics', 'Cuts to the Church. The soup kitchens my parish runs won\'t be paid for by the minister.']],
    },
    bullfighting: {
      up: [['bullfighting', 'Bullfighting protected. Today I raise a glass at the bullring. Olé!'], ['environmentalists', 'More public money for bullfights. A classic of our times.']],
      down: [['bullfighting', 'They\'re removing protection for bullfighting. It\'s our culture. Next they\'ll come for paella, you\'ll see.']],
    },
    animalWelfare: {
      up: [['environmentalists', 'Animal welfare law. My dog Lola votes too, though only with her tail.'],
        ['farmers', 'Animal welfare law. Now let someone who has seen a cow in person explain it to me.']],
    },
    euthanasia: { up: [['catholics', 'Euthanasia law. Today I\'m praying a little more than usual.'], ['secular', 'Euthanasia law. Dying with dignity is a right. Thank you to the families who fought for it.']] },
    memoryLaw: {
      up: [['patriots', 'Another memory law. They dig up the past while the rest of us pay the electricity bill.']],
      down: [['secular', 'They repealed the memory law. The roadside graves are still there, even if they\'re no longer in the Gazette.']],
    },
    civilService: {
      up: [['publicSector', 'More public jobs. My civil-service exam academy has tripled its students. Long live the desk.']],
      down: [['publicSector', 'Public job cuts. Fewer of us doing the same work. But the queue will still be the civil servant\'s fault.']],
    },
    energyBonus: { up: [['lowIncome', 'Bigger electricity discount. This winter I might turn on the heating without counting what each minute costs.']] },
    smeSupport: { up: [['selfEmployed', 'Support for the self-employed. They\'ve sent me the form: 46 pages. I\'ll fill it in during my free time, which I don\'t have.']] },
    farmSubsidy: {
      up: [['farmers', 'More farm support. It\'s something. Now pay a fair price per kilo, which is what we really want.']],
      down: [['farmers', 'Farm support cut. The tractors are coming out again. You know us.']],
    },
    tourismPromo: { up: [['tourismWorkers', 'More tourism promotion. I won\'t see my family this summer. Well, as usual.']] },
    industrialPolicy: { up: [['workers', 'Industrial plan. If they reopen a factory in my area, I\'ll buy a T-shirt with the minister on it.']] },
    rnd: { up: [['economista', 'More money for R&D. My favourite chart, finally with a line going up that isn\'t the debt. Thread 🧵']] },
    freeTrade: { up: [['farmers', 'New free-trade deal. I\'m competing with oranges from the other side of the world. Lovely.']] },
    foreignBuyers: { up: [['tenants', 'Tax on foreign buyers. Maybe my neighbourhood will stop being for sale in three languages.']] },
    landReform: { up: [['economista', 'New Land Law. In case anyone doubted it: house prices start from the ground up. Literally.']] },
    integration: { up: [['immigrants', 'More money for integration. Spanish classes for my mum. She now orders bread without pointing.']] },
    publicEnergy: { up: [['cronica', 'The government creates a public power company. Will it lower your bill? What the experts say will surprise you.']] },
    longTermCare: { up: [['pensioners', 'More money for long-term care. My neighbour has waited three years for her help. Please let it arrive in time.']] },
    regionalFunding: { up: [['rural', 'More regional funding. Let\'s see if it reaches the villages or stays in the capital, as usual.']] },
    justice: { up: [['cunado', 'More judges. Maybe my lawsuit with the neighbour over the hedge will be settled before the hedge dies of old age.']] },
    socialContrib: {
      up: [['selfEmployed', 'Contributions are up. Every month the fee arrives and every month I wonder what I did in a past life.']],
      down: [['workers', 'Contributions are down. Great. And who pays tomorrow\'s pensions? Asking for a 40-year-old friend.']],
    },
  };

  const GEN_HAPPY = [
    '{pol}: “{lvl}”. I don\'t know whose idea it was, but give them a raise.',
    'Today, for once, I opened the news and didn\'t get angry. {pol}. I\'ll just leave this here.',
    '{pol} is the first thing in ages designed for people like me. Noted.',
    'I\'ve been asking for this for years. {pol}. Now let\'s see if it actually happens.',
    'Look, {pres}, I didn\'t vote for you, but I\'ll give you {pol}. Once and never again.',
  ];
  const GEN_ANGRY = [
    '{pol}: “{lvl}”. Has anyone in government ever spoken to people like me? Just asking.',
    '{pol} is the last straw. Don\'t count on me next time.',
    'I just heard about {pol} and had to go for a walk round the block.',
    'Thanks, {pres}, for remembering us. Oh no, wait. {pol}. 🙃',
    'Explain {pol} to me slowly, because I don\'t get it. Or I do get it, and that\'s why I\'m like this.',
  ];

  const MOOD = {
    pensioners: {
      happy: ['Today I went to the bank and didn\'t come out in a bad mood. Something is changing in this country.',
        'My friends at the day centre say {pres} is very nice. I wouldn\'t go that far, but I won\'t deny it either.'],
      angry: ['At the day centre we talk about nothing else: this government forgets about us. And we vote. All of us. Always.',
        'With what I get, this month I had to choose between steak and heating. I went with the blanket.'],
    },
    youth: {
      happy: ['I don\'t want to jinx it, but for the first time I see some future. If you don\'t, I jinxed it.',
        'My friends no longer only talk about moving to Berlin. Now we also talk about staying. Weird.'],
      angry: ['The best-educated generation in history: I speak three languages and serve coffee in all three.',
        'At my age my parents had a flat, a car and two kids. I have a plant. And it\'s wilting.'],
    },
    parents: {
      happy: ['This year school books and lunches didn\'t leave me shaking. Small victories.'],
      angry: ['Being a mother in this country is an extreme sport. Work-life balance, they say. Ha.',
        'Between after-school clubs, lunches and backpacks, my bank account is seeking political asylum.'],
    },
    workers: {
      happy: ['Meeting at the factory and, for once, good news. Even the foreman was smiling. Strange, strange.'],
      angry: ['For months we\'ve watched everything go up except our wages. Things are heating up at the factory.',
        'If things carry on like this, the next meeting won\'t be for talking. It\'ll be for striking.'],
    },
    unemployed: {
      happy: ['Two interviews this week. Two! I don\'t even know what to wear.'],
      angry: ['CV number 214 sent. Reply number 0 received. Still counting.',
        'The job centre tells me to reinvent myself. I\'ve reinvented myself three times. I\'m a different person now and still unemployed.'],
    },
    lowIncome: {
      happy: ['This month I made it to the end of the month with 20 euros to spare. I\'m going to frame them.'],
      angry: ['I do my shopping with the calculator on my phone. It used to be for school maths; now it\'s for survival.',
        'I laugh so I don\'t cry, but I\'m laughing less and less.'],
    },
    selfEmployed: {
      happy: ['Good quarter for the business. I won\'t say it too loudly; the taxman has ears everywhere.'],
      angry: ['My self-employed fee and I have a toxic relationship: it always wins.',
        'Shut up shop at ten at night, did the numbers and opened it again. Just in case.'],
    },
    wealthy: {
      happy: ['Things are going reasonably well. I won\'t say it any louder in case someone from the tax office is reading.'],
      angry: ['My tax adviser recommended three things: patience, Portugal and patience.',
        'At the padel club there\'s only one topic: where to move. And it\'s not next door.'],
    },
    publicSector: {
      happy: ['We had cake at the office today. No idea whose birthday it was, but the mood was right.'],
      angry: ['Half as many of us as ten years ago doing twice the work. But the lazy-civil-servant meme still works, apparently.'],
    },
    farmers: {
      happy: ['Good harvest and fair prices. I can\'t believe it myself. Touching wood. Olive wood, of course.'],
      angry: ['I sell a kilo at one price and see it in the supermarket at three times that. Someone explain who keeps the difference.',
        'The tractors are serviced and the tanks are full. That\'s all I\'m saying.'],
    },
    rural: {
      happy: ['A young family moved back to the village this year. There are 61 of us now. We threw a party. Everyone came. All 61.'],
      angry: ['They closed the village\'s last cash machine. Now it\'s 30 km to get money out. Not emptied Spain: forgotten Spain.',
        'The doctor comes one day a week. If you fall ill on Tuesday, you hang on until Thursday.'],
    },
    catholics: {
      happy: ['At Mass today the priest even said something good about the government. I had to pinch myself.'],
      angry: ['It gets harder every day to say what we think in public. But we will keep doing it. With respect and without fear.'],
    },
    secular: {
      happy: ['Today I\'m proud of my country. Tomorrow probably not, but today yes.'],
      angry: ['I spent the day explaining the rule of law in class. Then I read the news and had to correct myself.'],
    },
    environmentalists: {
      happy: ['Spain ran on more sun and wind today than ever before. I bought an ice cream to celebrate. Vegan, obviously.'],
      angry: ['Another record summer. Another year of excuses. By the time we act, we\'ll hold the meeting by video call from the bottom of the sea.'],
    },
    feminists: {
      happy: ['Small steps, but in the right direction. We did this together.'],
      angry: ['Every step backwards will get an answer. On the streets, at the ballot box and at every family lunch.'],
    },
    patriots: {
      happy: ['Today I see flags on the balconies of my neighbourhood and I get emotional. This is Spain. 🇪🇸'],
      angry: ['This government is ashamed of its own country. We are not. 🇪🇸',
        'My grandfather fought for this land. My father worked for it. And now look. What a shame.'],
    },
    catalanNat: {
      happy: ['Avui fa bon dia a Catalunya. And I don\'t mean the weather.'],
      angry: ['The same old song from Madrid. And then they\'re surprised we want to leave.'],
    },
    basqueNat: {
      happy: ['Good news for Euskadi. Quiet negotiations work. That\'s all I\'m going to say.'],
      angry: ['From Madrid it seems Euskadi only exists when they need votes. Noted.'],
    },
    immigrants: {
      happy: ['My sister got her Spanish ID today. My mum made tamales for the whole building. This is Spain.'],
      angry: ['I work twelve hours, pay my taxes and some people still look at me funny on the metro. This is Spain too.'],
    },
    tenants: {
      happy: ['My landlord didn\'t raise the rent. Not one euro. I recorded it in case nobody believes me.'],
      angry: ['Half my salary goes on rent. The other half on surviving the rent.',
        'I went to see a flat: 1,100 euros, no windows, "ideal for active people who spend little time at home".'],
    },
    tourismWorkers: {
      happy: ['Record season and decent tips. My feet disagree, but my bank account doesn\'t.'],
      angry: ['Three summers without a holiday. Tourists come here to rest; I come here to get tired for them.'],
    },
    bullfighting: {
      happy: ['An afternoon at the bullring with a full house. The aficionados are alive and well. Olé!'],
      angry: ['Every year they want to take a little more from us. It\'s our culture and we will defend it.'],
    },
  };

  const EVENTS = {
    harvestShortage: [['farmers', 'My strawberries are ripe and there\'s nobody to pick them. Let the ones who wanted deportations come and pick them.'],
      ['economista', 'No seasonal workers, no harvest. Thread on what happens next to fruit prices 🧵']],
    euInfringement: [['trinchera', 'Brussels against Spain: now it turns out defending Spaniards is illegal.'],
      ['economista', 'Brussels opens a case. Thread on how much EU money is at stake 🧵']],
    coalitionCrisis: [['nocturno', 'Cabinet meetings will now be held with a mediator and a couples therapist.'],
      ['patriots', 'Either they honour the deal or they\'re out. That\'s not what we voted for.']],
    deportationStandoff: [['immigrants', 'My neighbour has spent three months in a detention centre waiting for a plane nobody wants to receive.'],
      ['trinchera', 'Countries of origin refuse to take back their criminals. Now what?']],
    firstStone: [['youth', 'I saw the cranes over the new estate. I entered the ballot. Three times, just in case.']],
    wildfires: [['meteo', '🔥 Red alert for extreme heat. Hydrate, find shade and no barbecues. Yes, Paco, you too.'],
      ['rural', 'I can see the fire from my window. We\'re all in the square with buckets and hoses. Don\'t forget us once it\'s out.']],
    dana: [['meteo', 'Our thoughts are with the areas hit by the floods. Please don\'t cross flooded roads. No car is worth a life.'],
      ['cunado', 'I saw these floods coming. I didn\'t say anything, but I saw them coming.']],
    generalStrike: [['workers', 'Not a single machine moved at the factory today. If this doesn\'t make them think, nothing will. #GeneralStrike'],
      ['selfEmployed', 'General strike. I\'m striking too today. Well, no, if I stop I don\'t get paid. But in spirit, I\'m with you.']],
    scandal: [['nocturno', 'The governing party announces it will investigate the corruption case thoroughly "as soon as it finds the paperwork, which has gone missing".'],
      ['cunado', 'Corruption in the governing party. Maximum surprise. Level: the sun rises in the east.']],
    cayucos: [['immigrants', 'Seeing the pictures of the boats breaks me inside. Years ago, that was me.'],
      ['trinchera', 'The Canaries overwhelmed. Where is the government?']],
    recordTourism: [['tourismWorkers', 'Record tourists. Record overtime. Record sore feet. Record everything.'],
      ['tenants', 'Record tourists. Now I understand why there isn\'t a single free flat in the whole neighbourhood.']],
    tractors: [['farmers', 'We\'re on the road. 400 tractors, 2,000 farmers and one demand: let us make a living from our work. 🚜'],
      ['cunado', 'Forty-minute jam because of the tractors. I support them, eh? But they could protest on a Sunday.']],
    blackout: [['abuela', 'The power went out across Spain and I was the only one in the family who knew where the candles were. Respect, please.'],
      ['youth', 'No power and no internet. I talked to my family over dinner. They\'re nice. Who knew.']],
    referendum: [['catalanNat', 'Votarem. Whatever happens. 🗳️'], ['patriots', 'An illegal referendum and the government just watching. This cannot be allowed.']],
    euFunds: [['economista', 'Another tranche of EU funds arrives. Thread on what the previous ones were spent on 🧵 (half finished, still looking)'],
      ['nocturno', 'Brussels asks Spain what it did with the funds and Spain replies "a little bit of everything".']],
    royalScandal: [['secular', 'Another Royal Household scandal. Anyone else want to ask why we all pay for it?'],
      ['nocturno', 'The Royal Household announces "maximum transparency" and posts a photo of a window.']],
    housingProtest: [['tenants', 'Thousands of us marched today. Placard in hand and rent still due. #HousingNow'],
      ['wealthy', 'Housing protests. Just buy one, like we all did. Oh, they can\'t. Well then.']],
    football: [['patriots', 'CHAMPIONS!!! VIVA ESPAÑA!!! 🇪🇸🏆'], ['catalanNat', 'Today even my uncle from Vic celebrated a Spain goal. Don\'t tell anyone.'],
      ['nocturno', 'The Prime Minister uses the national team\'s win to slip through three decrees "while nobody\'s looking".']],
    oilShock: [['selfEmployed', 'Filling up the van now costs as much as a weekend at the beach. Minus the beach.'],
      ['economista', 'Oil is soaring. Thread on what\'s coming next for inflation 🧵 (spoiler: nothing good)']],
    ecbHike: [['youth', 'The ECB raised rates. My mortgage doesn\'t know because I don\'t have one. Nor will I, at this rate.'],
      ['parents', 'Rate rise. My mortgage payment went up more than my kids\' grades.']],
    whiteTide: [['nurse', 'Today we\'re not on the ward, we\'re on the street. For our patients. #WhiteTide'],
      ['teacher', 'Teachers and doctors together on the street. We\'re the ones holding this up. Don\'t let them forget it.']],
    techHub: [['youth', 'A tech giant is coming to Spain. Maybe I can stop sending CVs to Amsterdam.'],
      ['economista', 'A tech giant arrives. Thread on what it means for productivity 🧵 (it\'s good, spoiler)']],
    bailout: [['economista', 'The markets have turned off the tap. You know what that means: long thread and strong coffee 🧵'],
      ['pensioners', 'We\'ve lived through this once. I pray to God that this time it isn\'t the usual people who pay.']],
    pensionReform: [['pensioners', 'Brussels wants to touch pensions. Let them come to my neighbourhood and say it to my face.']],
    ceutaJump: [['trinchera', 'Tension in Ceuta after a mass fence jump.'], ['immigrants', 'Behind every jump there\'s a story. Mine started like that. Don\'t forget it.']],
    narco: [['trinchera', 'Drug speedboats roam free. The Guardia Civil has twenty-year-old equipment.'],
      ['patriots', 'Full support for the Guardia Civil. They risk their lives against the narcos with whatever they have.']],
    waterCuts: [['abuela', 'Water cuts. I filled the bath, four jugs and the paella pan. Just in case.'],
      ['meteo', 'Still no significant rain on the horizon. Sorry. It\'s not my fault, honestly.']],
    erCollapse: [['nurse', 'Twelve-hour shift. Patients in the corridors. Colleagues crying in the toilets. This isn\'t a crisis, it\'s normal now.'],
      ['doctor', 'A&E overwhelmed. If it isn\'t a real emergency, go to your health centre. Oh, there are no appointments there either. Right.']],
    pensionerMarch: [['pensioners', 'Today we\'re on the streets. With walking sticks, walkers and our heads held high. #PensionersMarch'],
      ['youth', 'My grandma at the protest with a placard bigger than her. Absolute icon.']],
    capitalFlight: [['wealthy', 'That\'s it, I\'m leaving. I\'ll send postcards from Lisbon.'], ['altavoz', 'Big fortunes threaten to leave. Let them go, but they should pay what they owe before they shut the door.']],
    taxEvasion: [['lowIncome', 'I declare every last euro and they have accounts in tax havens. What a country.'],
      ['nocturno', 'A man from Albacete discovers he has no tax-haven account at all and feels out of place.']],
    heatDeath: [['meteo', 'Please look after the elderly. Call your grandparents today. Heat kills.'],
      ['pensioners', 'I haven\'t left the house in three weeks this summer. The fan and I are family now.']],
  };

  const SITS = {
    housingCrisis: {
      on: [['tenants', 'It\'s official: a housing emergency. I knew it the day my flat-share got a waiting list.']],
      during: [['youth', 'Went to see a room: 600 euros, no window, "lots of charm". The charm was a plastic plant.'],
        ['nocturno', 'A young person in Madrid manages to rent a flat and the scientific community asks to study the case.']],
      off: [['tenants', 'They say the worst of the housing crisis is over. My rent didn\'t get the memo, but I\'m happy for the headline.']],
    },
    drought: {
      on: [['farmers', 'Extreme drought declared. My olive trees are thirstier than I am after a wedding.']],
      during: [['meteo', 'Rain? I owe you some. Still nothing on the horizon. So sorry.'], ['rural', 'In the village we pray to Saint Isidore three times a day. Yesterday we did it on a livestream.']],
      off: [['farmers', 'It rained. IT RAINED! I went out to the fields to get soaked like a kid.']],
    },
    recession: {
      on: [['economista', 'It\'s official: recession. Thread with everything you need to know 🧵 (and everything you don\'t want to know)']],
      during: [['selfEmployed', 'Recession. At the bar, customers order one coffee and one tapa between two. You can tell.'], ['cunado', 'I could fix this crisis with two measures. Not saying which, they\'ll copy me.']],
      off: [['economista', 'We\'re out of recession. Don\'t celebrate yet, I know you. But today is a good day.']],
    },
    boom: {
      on: [['economista', 'The economy is flying. Chart of the day: everything up. Enjoy it, it isn\'t always like this.']],
      during: [['wealthy', 'Good times. I say it quietly in case the taxman hears.'], ['cunado', 'Everything\'s going well thanks to me: I bought a new TV and boosted consumption.']],
      off: [['economista', 'The boom is over. All good things… you know the rest.']],
    },
    massUnemployment: {
      on: [['youth', 'They call us the "lost generation". The ones who got us here are the lost ones.']],
      during: [['unemployed', 'In the dole queue I bumped into two classmates from university. We\'ve made it an alumni reunion.']],
      off: [['youth', 'The press says we\'re no longer the "lost generation". Good. I\'m still looking for the keys to my future, but good.']],
    },
    fullEmployment: {
      on: [['economista', 'Full employment. Not long ago I\'d have put that in quotation marks. Not today.']],
      during: [['selfEmployed', 'I\'m looking for a waiter and can\'t find one. Never thought I\'d say that.']],
      off: [['unemployed', 'Full employment is over. Just when I was about to find a job.']],
    },
    independenceCrisis: {
      on: [['catalanNat', 'Hem arribat fins aquí. We will not take a single step back.'], ['patriots', 'Spain will not break. However hard they try.']],
      during: [['nocturno', 'A family in Lleida has to hold two Christmas dinners to avoid talking politics.']],
      off: [['catalanNat', 'The crisis has calmed down. The conflict hasn\'t. But at least today we can have dinner in peace.']],
    },
    debtCrisis: {
      on: [['economista', 'The risk premium is soaring. My chart no longer fits on the screen. Thread 🧵']],
      during: [['pensioners', 'Debt crisis. We lived through it and we paid for it. Never again.']],
      off: [['economista', 'The risk premium is finally falling. Tonight I\'ll sleep eight hours for the first time in months.']],
    },
    excessiveDeficit: {
      on: [['economista', 'Brussels opens an excessive-deficit procedure. Thread with the numbers 🧵 (they\'re ugly)']],
      during: [['cunado', 'The government spends more than it takes in. Like me in the sales, but with our money.']],
      off: [['economista', 'Out of the deficit procedure. The books can breathe. So can I.']],
    },
    overtourism: {
      on: [['tenants', 'Tourism-phobia, they call it. I call it wanting to live in my neighbourhood without asking a suitcase\'s permission.']],
      during: [['tourismWorkers', 'Residents protest against tourists and I serve them all. I feel like I\'m in the middle of a divorce.']],
      off: [['tourismWorkers', 'The anti-tourist mood has calmed down. I can recommend my bar again without fear.']],
    },
    energyCrisis: {
      on: [['lowIncome', 'Energy crisis. The electricity bill is now my most recurring nightmare.']],
      during: [['abuela', 'I run the washing machine at three in the morning like it\'s a secret operation. All because of the electricity.']],
      off: [['lowIncome', 'The electricity bill has come down. I turned on the living-room lamp just to celebrate.']],
    },
    crimeWave: {
      on: [['trinchera', 'Crime wave: residents are afraid.']],
      during: [['parents', 'I no longer let my daughter walk home alone. Maybe I\'m overreacting, but I\'d rather overreact.']],
      off: [['cunado', 'Crime is down. I could already walk the streets calmly, but now at night too.']],
    },
    demographicWinter: {
      on: [['nocturno', 'Statistics office confirms more pedigree dogs than babies are born in Spain. The dogs declined to comment.']],
      during: [['parents', 'Why don\'t we have more kids? Look at my payslip, look at my rent, then we\'ll talk.']],
      off: [['parents', 'The birth rate is up. My mums\' group no longer fits in the playground.']],
    },
    innovationHub: {
      on: [['youth', 'Spain, a tech hub. My friends who left for Berlin are already looking at flights home.']],
      during: [['economista', 'Chart of the day: tech investment. Finally a chart that brings joy.']],
      off: [['youth', 'The tech hub is over. Time to dust off my German.']],
    },
    corruptionCulture: {
      on: [['nocturno', 'Spain creates a Ministry of Corruption to manage it more efficiently.']],
      during: [['cunado', 'All politicians are the same. Except mine, who is worse.']],
      off: [['secular', 'Corruption is down. Turns out institutions work when they\'re allowed to.']],
    },
  };

  const SIMS = {
    unemployment: { up: [['unemployed', 'Unemployment is up. The job centre knows me by my first name now.']], down: [['workers', 'Unemployment is down. Five new lads started at the factory. You can feel it.']] },
    inflation: { up: [['lowIncome', 'Went to the supermarket with 50 euros and came back with one bag. One. And it wasn\'t heavy.'], ['abuela', 'A dozen eggs for what a dozen slices of ham used to cost. What next.']],
      down: [['parents', 'My shopping came out a little cheaper. Not much, but I noticed. Am I dreaming?']] },
    housing: { up: [['tenants', 'My landlord raises the rent "because of the market". The market: a man nobody knows who always wins.']],
      down: [['youth', 'They say house prices are falling. I\'m off to look at flats. Back in five minutes, crying.']] },
    energy: { up: [['lowIncome', 'I read this month\'s electricity bill sitting down. And I still felt dizzy.']], down: [['abuela', 'Electricity is cheaper. Now I can have the telly and the heater on at the same time, like a queen.']] },
    growth: { up: [['economista', 'The economy is growing. Chart of the day: little arrow up. Don\'t get used to it.']], down: [['selfEmployed', 'You can feel the slowdown. Customers who used to order now just ask. And leave.']] },
    crime: { up: [['parents', 'Two flats in my building were burgled this week. We\'re all on edge.']], down: [['cunado', 'Crime is down. Now I can leave my bike without a lock. Lie, no I can\'t.']] },
    health: { up: [['doctor', 'Finally more colleagues at the health centre. I can spend more than five minutes with each patient. Luxury.']],
      down: [['pensioners', 'I asked for a GP appointment and got one in three weeks. Hope my cold lasts.']] },
    water: { up: [['farmers', 'Reservoirs at rock bottom. My olive trees and I look at the sky every morning.']], down: [['rural', 'It\'s finally raining in the village. The grandmas came out to their doorsteps to watch it like a parade.']] },
    riskPremium: { up: [['economista', 'The risk premium is up. Don\'t panic. Well, a little. Thread 🧵']] },
    realWage: { up: [['workers', 'This year my wage goes further. Nothing to throw a party about, but nothing to tear my hair out about either.']],
      down: [['workers', 'I got a raise and I\'m still worse off every month. Explain it to me like I\'m five.']] },
    tourism: { up: [['tourismWorkers', 'This summer the tourists don\'t fit on the beach or on my terrace. Nor do my feet fit in my shoes, from all the walking.']] },
    corruption: { up: [['cunado', 'Another corruption case. I\'m not even surprised. Or outraged. Well, a little.']] },
    tension: { up: [['nocturno', 'A Madrid–Barcelona couple decide not to talk politics until further notice. They haven\'t spoken for three days.']] },
    birthrate: { up: [['parents', 'Prams are back in my neighbourhood. Something is happening.']] },
  };

  const TREND = {
    unemployment: { up: 'unemployment keeps rising', down: 'unemployment is falling' },
    inflation: { up: 'the shopping basket keeps getting dearer', down: 'prices are finally easing' },
    housing: { up: 'rents are still sky-high', down: 'housing is becoming a little more affordable' },
    energy: { up: 'electricity is still through the roof', down: 'electricity bills are falling' },
    growth: { up: 'the economy is growing', down: 'the economy is slowing' },
    health: { up: 'public healthcare is improving', down: 'waiting lists are growing' },
    education: { up: 'public education is improving', down: 'public education is getting worse' },
    crime: { up: 'crime is rising on our streets', down: 'crime is falling' },
    poverty: { up: 'more and more families can\'t make ends meet', down: 'fewer families are struggling' },
    riskPremium: { up: 'the risk premium is soaring', down: 'the risk premium is calming down' },
    depopulation: { up: 'the villages keep emptying', down: 'the villages are gaining people again' },
    precarity: { up: 'insecure work keeps growing', down: 'there are more stable contracts' },
    corruption: { up: 'corruption is back on the front pages', down: 'there are fewer corruption cases' },
    realWage: { up: 'wages go further', down: 'wages go less and less far' },
  };
  const OPP_JAB = {
    PSD: ['While {pres} cosies up to the far right, {what}. Spain deserves a different government.',
      'Facts, not propaganda: {what}. The right-wing government has no answers.'],
    UC: ['While {pres} poses for photos, {what}. Spain needs a change of course, and it needs it now.',
      'Facts, not propaganda: {what}. The {pres} government has run out of excuses.'],
    VP: ['{what} and the government goes from party to party. Decent Spaniards can\'t take any more. 🇪🇸',
      'Not one word from the government about the only thing that matters: {what}. Shameful.'],
    IP: ['{what} and people are having a hard time. This government was supposed to be different.',
      'While {what}, they congratulate each other in La Moncloa. Come down to the street for a while.'],
    any: ['{what}. That\'s the one reality you won\'t see in the government\'s adverts.',
      'Reminder for {pres}: {what}. You\'re welcome.'],
  };
  const OWN_BRAG = ['Good news: {what}. That\'s hard work, not luck. #{party}Delivers',
    '{what}. Without making noise. We keep going.', 'Some would rather not see it, but {what}. And this is only the beginning.'];
  const OPP_DISMISS = ['The fact that {what} is not thanks to {pres}. It\'s despite {pres}.', 'They say {what}. Tell that to people who can\'t make ends meet.',
    'Lots of boasting that {what}. Let\'s see how long it lasts.'];
  const LEADER_POSTS = ['Today I was in {region}. Thank you for the warmth and for the criticism too: you learn from both. 🙏',
    'Long meeting, cold coffee and good ideas. We keep working for the many. 💪',
    'Governing is listening. First thing this morning, with mayors from {region}. Time to get to work.',
    'My grandmother used to say: "nothing worth having comes easy". Today it was hard, but we\'re getting there.',
    'A short break in the schedule to watch the match. Then back to work. ⚽'];

  const AMBIENT = [
    ['cunado', 'I could fix this country in two afternoons. But of course, they won\'t let me.'],
    ['cunado', 'Mark my words: we\'ll see. And when we see, I\'ll remember I said so.'],
    ['abuela', 'My granddaughter taught me how to use emojis. 👍👍👍 Now I don\'t know how to stop. 👍'],
    ['nocturno', 'A man from Teruel manages to explain the D\'Hondt method at a family dinner and vanishes in a cloud of light.'],
    ['nocturno', 'The Senate meets to debate whether anyone knows what the Senate is for. No quorum.'],
    ['nocturno', 'Study confirms that 100% of Spaniards know exactly what they would do as Prime Minister.'],
    ['economista', 'Chart of the day: public debt. I\'ve put it on a black background so it doesn\'t show as much.'],
    ['teacher', 'Today I asked my class who the Prime Minister is. One pupil said "the one from the memes". Technically correct.'],
    ['student', 'Is who\'s in government on the exam? Because it changes a lot and I don\'t have time.'],
    ['boletin', '🤖 Today\'s Official Gazette has 412 pages. I\'ll save you the read: nothing about you. Or maybe. I don\'t know, I\'m a bot.'],
  ];
  const WEATHER = {
    1: ['❄️ Cold week on the meseta. Wrap up warm and check your windscreen before you drive.', '🌧️ A front arrives from the west. Galicia, you knew this already. Everyone else, umbrellas.'],
    2: ['🌸 Spring across Spain. Hay fever sufferers, our deepest sympathy.', '🌦️ A crazy weather week: sun, rain and hail, sometimes on the same day. Normal for April.'],
    3: ['☀️ Heat inland. If you can, the siesta is a public-health measure.', '🌡️ Tropical nights on the coast. The fan is your best friend.'],
    4: ['🍂 Proper autumn. Get the jackets out, it\'s time.', '🌧️ The rain is back. The reservoirs are grateful; your shoes, less so.'],
  };

  G.SOCIAL_EN = { CAST, EXTRAS, POLS, PARTY_VOICE, REGIONAL_VOICE, PARTY_REGION, MEDIA, POLICY, GEN_HAPPY, GEN_ANGRY, MOOD, EVENTS, SITS, SIMS, TREND, OPP_JAB, OWN_BRAG, OPP_DISMISS, LEADER_POSTS, AMBIENT, WEATHER };
})(typeof window !== 'undefined' ? window : globalThis);
