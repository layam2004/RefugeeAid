export type EncyclopediaCategory =
  | 'Monument'
  | 'Fort & Palace'
  | 'Temple & Sacred Site'
  | 'Heritage & Nature'
  | 'Indian Food'
  | 'Currency (Coins & Notes)'
  | 'Rivers of India';

export interface EncyclopediaImage {
  src: string;
  caption: string;
}

export interface EncyclopediaPlace {
  slug: string;
  name: string;
  location: string;
  state: string;
  category: EncyclopediaCategory;
  era: string;
  unesco?: string;
  shortDescription: string;
  overview: string;
  history: string;
  architecture: string;
  highlights: string[];
  coverImage: string;
  images: EncyclopediaImage[];
}

export const INDIAN_ENCYCLOPEDIA_PLACES: EncyclopediaPlace[] = [
  {
    slug: 'taj-mahal',
    name: 'Taj Mahal',
    location: 'Agra',
    state: 'Uttar Pradesh',
    category: 'Monument',
    era: '1632–1653 CE (Mughal Empire)',
    unesco: 'UNESCO World Heritage Site (1983)',
    shortDescription:
      'An ivory-white marble mausoleum on the southern bank of the Yamuna River, commissioned by Mughal Emperor Shah Jahan in memory of Mumtaz Mahal.',
    overview:
      'The Taj Mahal is one of the most celebrated monuments in the world and a masterpiece of Mughal architecture. Set within a symmetrical Charbagh (four-part) garden along the Yamuna River in Agra, it combines Persian, Islamic, and Indian architectural traditions in Makrana white marble inlaid with semi-precious stones.',
    history:
      'Commissioned in 1632 by Emperor Shah Jahan after the death of his wife Mumtaz Mahal, construction of the main mausoleum took roughly twelve years, with surrounding mosques, gateways, and gardens completed around 1653. More than 20,000 artisans, calligraphers, and stonecutters contributed under chief architect Ustad Ahmad Lahori.',
    architecture:
      'The central mausoleum rises on a square marble plinth flanked by four slender 40-meter minarets tilted slightly outward to protect the tomb in an earthquake. Its double onion dome, pishtaq (arched portals), and pietra dura (parchin kari) floral inlays of lapis lazuli, jasper, and jade give the facade a luminous appearance that shifts hue with the light of day.',
    highlights: [
      'Symmetrical Charbagh gardens with reflecting pools leading to the marble plinth',
      'Intricate pietra dura floral inlays crafted from semi-precious stones',
      'Red sandstone Jawab and Mosque flanking the white marble mausoleum',
      'Recognized as one of the New Seven Wonders of the World',
    ],
    coverImage: '/encyclopedia/taj-mahal/1.jpg',
    images: [
      {
        src: '/encyclopedia/taj-mahal/1.jpg',
        caption: 'Front view of the Taj Mahal across the reflecting pool and Charbagh gardens in Agra',
      },
      {
        src: '/encyclopedia/taj-mahal/2.jpg',
        caption: 'Marble pietra dura floral inlay craftsmanship on the Taj Mahal facade',
      },
      {
        src: '/encyclopedia/taj-mahal/3.jpg',
        caption: 'Central marble dome and chhatri pavilions crowning the mausoleum',
      },
    ],
  },
  {
    slug: 'red-fort',
    name: 'Red Fort (Lal Qila)',
    location: 'Old Delhi',
    state: 'Delhi',
    category: 'Fort & Palace',
    era: '1638–1648 CE (Mughal Empire)',
    unesco: 'UNESCO World Heritage Site (2007)',
    shortDescription:
      'A historic 17th-century red sandstone fortress in Old Delhi that served as the main residence of the Mughal emperors for nearly two centuries.',
    overview:
      'Named for its massive enclosing walls of red sandstone, the Red Fort (Lal Qila) was constructed by Emperor Shah Jahan as the palace fort of Shahjahanabad, the new capital of the Mughal Empire. Today it stands as a powerful symbol of Indian sovereignty, where the Prime Minister hoists the national flag every Independence Day.',
    history:
      'Construction began in 1638 when Shah Jahan shifted his capital from Agra to Delhi and finished in 1648. The fort remained the ceremonial seat of the Mughal dynasty until 1857, after which large sections were repurposed by the British military before later being conserved as a national monument.',
    architecture:
      'Designed by Ustad Ahmad Lahori, the octagonal complex stretches over 2.4 kilometers of fortified walls punctuated by the grand Lahori and Delhi Gates. Inside, pavilions such as the Diwan-i-Aam (Hall of Public Audience), Diwan-i-Khas (Hall of Private Audience), and Moti Masjid showcase marble relief work and a continuous water channel known as the Nahr-i-Behisht (Stream of Paradise).',
    highlights: [
      'Grand Lahori Gate and covered Chhatta Chowk bazaar arcade',
      'Diwan-i-Khas, once home to the famed Peacock Throne',
      'Nahr-i-Behisht water channel linking the imperial marble pavilions',
      'Site of India’s annual Independence Day address on 15 August',
    ],
    coverImage: '/encyclopedia/red-fort/1.jpg',
    images: [
      {
        src: '/encyclopedia/red-fort/1.jpg',
        caption: 'Red sandstone ramparts and Lahori Gate of the Red Fort in Delhi',
      },
      {
        src: '/encyclopedia/red-fort/2.jpg',
        caption: 'Naubat Khana (Drum House) inside the Red Fort complex',
      },
      {
        src: '/encyclopedia/red-fort/3.jpg',
        caption: 'Chhatta Chowk, the vaulted covered market inside Lahori Gate',
      },
    ],
  },
  {
    slug: 'qutub-minar',
    name: 'Qutub Minar',
    location: 'Mehrauli, New Delhi',
    state: 'Delhi',
    category: 'Monument',
    era: '1199–1220 CE (Delhi Sultanate)',
    unesco: 'UNESCO World Heritage Site (1993)',
    shortDescription:
      'The tallest brick minaret in the world at 72.5 meters, adorned with fluted sandstone stories and intricate Arabic calligraphy in Mehrauli.',
    overview:
      'Rising 72.5 meters above the Qutb complex in southern Delhi, the Qutub Minar is a soaring victory tower and minaret of Indo-Islamic architecture. Surrounded by ancient mosques, tombs, and the rust-resistant Iron Pillar of Delhi, the complex captures centuries of early Sultanate history.',
    history:
      'Qutb ud-Din Aibak began construction of the tower in 1199 CE, and his successor Shams ud-Din Iltutmish added three more stories by 1220 CE. Later rulers, including Firoz Shah Tughlaq and Sikandar Lodi, repaired and restored the upper marble and sandstone tiers after lightning damage.',
    architecture:
      'Built primarily of red and buff sandstone with white marble on the upper levels, the minaret tapers from a 14.3-meter base to 2.75 meters at its summit. Each of its five distinct stories features projecting balconies supported by stalactite-like muqarnas corbels and bands of Quranic inscriptions.',
    highlights: [
      '72.5-meter five-story tapering tower with 379 internal spiral steps',
      '4th-century Gupta-era Iron Pillar famous for resisting corrosion',
      'Quwwat-ul-Islam Mosque and the intricately carved Alai Darwaza gateway',
      'Masterpiece of early Indo-Islamic stone carving and calligraphy',
    ],
    coverImage: '/encyclopedia/qutub-minar/1.jpg',
    images: [
      {
        src: '/encyclopedia/qutub-minar/1.jpg',
        caption: 'The soaring five-story tower of Qutub Minar in Mehrauli, Delhi',
      },
      {
        src: '/encyclopedia/qutub-minar/2.jpg',
        caption: 'Qutub Minar viewed alongside the surrounding sandstone arches of the Qutb complex',
      },
      {
        src: '/encyclopedia/qutub-minar/3.jpg',
        caption: 'Close-up of the carved muqarnas balcony and calligraphic sandstone bands',
      },
    ],
  },
  {
    slug: 'india-gate',
    name: 'India Gate',
    location: 'Kartavya Path, New Delhi',
    state: 'Delhi',
    category: 'Monument',
    era: '1921–1931 CE (Modern Era)',
    shortDescription:
      'A 42-meter sandstone triumphal arch in New Delhi commemorating more than 70,000 soldiers of the British Indian Army who fell in the First World War.',
    overview:
      'Standing at the ceremonial eastern axis of Kartavya Path (formerly Rajpath), India Gate is New Delhi’s most recognizable national war memorial. Surrounded by expansive lawns and fountains, it honors fallen soldiers and hosts national parades and public gatherings.',
    history:
      'Designed by Sir Edwin Lutyens, its foundation stone was laid in 1921 and the monument was inaugurated in 1931 as the All India War Memorial. In 1972, the Amar Jawan Jyoti (Flame of the Immortal Soldier) was added beneath the arch, later integrated with the adjoining National War Memorial in 2019.',
    architecture:
      'Standing 42 meters tall and crafted from yellow and red Bharatpur sandstone, the arch draws inspiration from classical triumphal arches. The names of over 13,000 soldiers are inscribed directly onto its stone masonry, capped by a large stone bowl at the summit.',
    highlights: [
      '42-meter arch anchoring the ceremonial boulevard of New Delhi',
      'Over 13,000 soldier names inscribed across the sandstone walls',
      'Adjoining National War Memorial and Amar Jawan Jyoti',
      'Iconic backdrop for India’s annual Republic Day Parade',
    ],
    coverImage: '/encyclopedia/india-gate/1.jpg',
    images: [
      {
        src: '/encyclopedia/india-gate/1.jpg',
        caption: 'Front view of the 42-meter sandstone arch of India Gate in New Delhi',
      },
      {
        src: '/encyclopedia/india-gate/2.jpg',
        caption: 'Sandstone canopy pavilion located just behind India Gate',
      },
      {
        src: '/encyclopedia/india-gate/3.jpg',
        caption: 'Inscribed names of fallen soldiers carved into the monument’s stone panels',
      },
    ],
  },
  {
    slug: 'hawa-mahal',
    name: 'Hawa Mahal',
    location: 'Jaipur',
    state: 'Rajasthan',
    category: 'Fort & Palace',
    era: '1799 CE (Rajput Era)',
    shortDescription:
      'Jaipur’s iconic "Palace of Winds," a five-story pink sandstone facade featuring 953 delicately latticed jharokha windows.',
    overview:
      'Rising directly along a bustling street in Jaipur’s old walled city, Hawa Mahal is a honeycomb-like five-story structure built from red and pink sandstone. Designed to allow royal ladies to observe street festivals unseen while enjoying cool breezes, it has become the emblem of the Pink City.',
    history:
      'Commissioned in 1799 by Maharaja Sawai Pratap Singh, grandson of Jaipur’s founder Maharaja Sawai Jai Singh II, the palace was designed by architect Lal Chand Ustad as an extension of the City Palace complex.',
    architecture:
      'Resembling the crown of Lord Krishna, the curved facade houses 953 miniature arched windows (jharokhas) fitted with intricate latticework (jali). These vents harness the Venturi effect, channeling cool air through the chambers even during Rajasthan’s intense summers. Remarkably, the upper floors are connected by ramps rather than staircases.',
    highlights: [
      '953 carved jharokha lattice windows engineered for natural ventilation',
      'Five-story pyramidal pink sandstone facade inspired by Krishna’s crown',
      'Curved chhatris, hanging balconies, and stained-glass courtyard windows',
      'Panoramic views over Jantar Mantar and the Pink City rooftops',
    ],
    coverImage: '/encyclopedia/hawa-mahal/1.jpg',
    images: [
      {
        src: '/encyclopedia/hawa-mahal/1.jpg',
        caption: 'East street-facing pink sandstone facade of Hawa Mahal in Jaipur',
      },
      {
        src: '/encyclopedia/hawa-mahal/2.jpg',
        caption: 'Closer view of the 953 latticed jharokha windows and domed chhatris',
      },
      {
        src: '/encyclopedia/hawa-mahal/3.jpg',
        caption: 'Inner courtyard and fountain pavilion behind the Hawa Mahal facade',
      },
    ],
  },
  {
    slug: 'amer-fort',
    name: 'Amer Fort (Amber Fort)',
    location: 'Amer, Jaipur',
    state: 'Rajasthan',
    category: 'Fort & Palace',
    era: '1592 CE (Kachwaha Rajput Era)',
    unesco: 'UNESCO World Heritage Site (2013, Hill Forts of Rajasthan)',
    shortDescription:
      'A hilltop fortress-palace overlooking Maota Lake near Jaipur, famed for its grand courtyards and the glittering Sheesh Mahal mirror palace.',
    overview:
      'Perched atop a rugged hill in Amer just outside Jaipur, Amer Fort blends rugged Rajput military defenses with opulent Mughal-influenced palace interiors. Its golden sandstone and marble walls reflect dramatically in Maota Lake below.',
    history:
      'Began in 1592 by Raja Man Singh I, a trusted general of Emperor Akbar, the fort was expanded over the next century and a half by Jai Singh I and later Kachwaha rulers before the royal capital moved down to Jaipur in 1727.',
    architecture:
      'Organized across four main courtyard levels, Amer Fort features the Suraj Pol (Sun Gate), the Diwan-i-Aam, the intricately painted Ganesh Pol gateway, and the celebrated Sheesh Mahal (Mirror Palace), whose walls and ceilings shimmer with thousands of inlaid convex mirrors.',
    highlights: [
      'Sheesh Mahal (Hall of Mirrors) illuminated by a single candle flame',
      'Frescoed Ganesh Pol gateway connecting private royal apartments',
      'Sukh Niwas cooled by water channels flowing beneath marble floors',
      'Overlooks Maota Lake and connects via tunnels to Jaigarh Fort',
    ],
    coverImage: '/encyclopedia/amer-fort/1.jpg',
    images: [
      {
        src: '/encyclopedia/amer-fort/1.jpg',
        caption: 'Amer Fort rising above Maota Lake in the Aravalli hills near Jaipur',
      },
      {
        src: '/encyclopedia/amer-fort/2.jpg',
        caption: 'Baradari pavilion at the center of Man Singh Palace courtyard',
      },
      {
        src: '/encyclopedia/amer-fort/3.jpg',
        caption: 'Fortified ramparts and terraced gardens of Amber Fort',
      },
    ],
  },
  {
    slug: 'golden-temple',
    name: 'Golden Temple (Harmandir Sahib)',
    location: 'Amritsar',
    state: 'Punjab',
    category: 'Temple & Sacred Site',
    era: '1589–1604 CE (Sikh Heritage)',
    shortDescription:
      'The holiest gurdwara of Sikhism, shimmering in gold leaf at the center of the sacred Amrit Sarovar pool in Amritsar.',
    overview:
      'Sri Harmandir Sahib, popularly known as the Golden Temple, is the spiritual and cultural heart of Sikhism. Built around a serene man-made sacred tank (Amrit Sarovar), it welcomes visitors of every faith and operates one of the world’s largest free community kitchens (Langar).',
    history:
      'The site’s sacred pool was excavated by Guru Ram Das in 1577, and Guru Arjan Dev oversaw construction of the central shrine between 1589 and 1604, installing the Adi Granth inside. In the early 19th century, Maharaja Ranjit Singh gilded the upper sanctum with gold-plated copper sheets.',
    architecture:
      'Placed deliberately lower than its surrounding streets with four entrances facing all cardinal directions to symbolize openness to all people, the two-story marble sanctum sits on a square platform linked to the white marble parikrama walkway by a causeway. Its gilded domes and floral pietra dura panels fuse Rajput and Mughal artistry.',
    highlights: [
      'Gilded sanctum set within the tranquil waters of the Amrit Sarovar',
      'Four cardinal entrances welcoming people of all backgrounds',
      'Guru ka Langar serving free meals to tens of thousands daily',
      'Adjoining Akal Takht, the highest temporal seat of Sikh authority',
    ],
    coverImage: '/encyclopedia/golden-temple/1.jpg',
    images: [
      {
        src: '/encyclopedia/golden-temple/1.jpg',
        caption: 'Sri Harmandir Sahib gilded sanctum reflected in the Amrit Sarovar pool',
      },
      {
        src: '/encyclopedia/golden-temple/2.jpg',
        caption: 'Illuminated Akal Takht within the Golden Temple complex at dusk',
      },
      {
        src: '/encyclopedia/golden-temple/3.jpg',
        caption: 'Causeway and marble walkways leading to the Golden Temple sanctum',
      },
    ],
  },
  {
    slug: 'gateway-of-india',
    name: 'Gateway of India',
    location: 'Apollo Bunder, Mumbai',
    state: 'Maharashtra',
    category: 'Monument',
    era: '1913–1924 CE (Indo-Saracenic Era)',
    shortDescription:
      'A 26-meter basalt waterfront arch overlooking the Arabian Sea in Mumbai, built in Indo-Saracenic style at Apollo Bunder.',
    overview:
      'Standing proudly on the waterfront at Apollo Bunder in South Mumbai, the Gateway of India is Mumbai’s signature coastal landmark. Looking out across Mumbai Harbour toward Elephanta Island, it greets ferries, travelers, and evening crowds along the promenade.',
    history:
      'Commissioned to commemorate the 1911 landing of King George V and Queen Mary at Apollo Bunder, the arch was designed by Scottish architect George Wittet. Construction lasted from 1913 to 1924. Historically, it was also the ceremonial point from which the last British troops departed India in February 1948.',
    architecture:
      'Standing 26 meters high and built of yellow Kharodi basalt with reinforced concrete, the monument combines a Roman-inspired central triumphal arch with 16th-century Gujarati Islamic stone latticework, octagonal corner turrets, and domed pavilions.',
    highlights: [
      '26-meter basalt arch overlooking Mumbai Harbour and the Arabian Sea',
      'Blend of Gujarati architectural motifs and classical triumphal arch geometry',
      'Embarkation point for boat ferries to the UNESCO-listed Elephanta Caves',
      'Located beside the historic Taj Mahal Palace Hotel',
    ],
    coverImage: '/encyclopedia/gateway-of-india/1.jpg',
    images: [
      {
        src: '/encyclopedia/gateway-of-india/1.jpg',
        caption: 'The Gateway of India basalt arch standing on the Apollo Bunder waterfront',
      },
      {
        src: '/encyclopedia/gateway-of-india/2.jpg',
        caption: 'Central stone arch of the Gateway of India at Apollo Bunder',
      },
      {
        src: '/encyclopedia/gateway-of-india/3.jpg',
        caption: 'Ceremonial gathering beside the Gateway of India in Mumbai',
      },
    ],
  },
  {
    slug: 'ajanta-caves',
    name: 'Ajanta Caves',
    location: 'Chhatrapati Sambhajinagar (Aurangabad)',
    state: 'Maharashtra',
    category: 'Temple & Sacred Site',
    era: '2nd century BCE – 6th century CE',
    unesco: 'UNESCO World Heritage Site (1983)',
    shortDescription:
      'Thirty rock-cut Buddhist cave monuments carved into a horseshoe-shaped basalt cliff, celebrated for ancient frescoes and sculptures.',
    overview:
      'Tucked into a forested gorge above the Waghora River in Maharashtra, the Ajanta Caves preserve some of the finest surviving masterpieces of ancient Indian Buddhist art. Carved directly into vertical volcanic basalt rock, the caves served as monastic retreats and worship halls.',
    history:
      'Excavated in two major phases—first under the Satavahana dynasty (2nd–1st century BCE) and later under the Vakataka Empire (5th century CE)—the caves lay hidden beneath dense jungle for centuries until British officer John Smith rediscovered Cave 10 while hunting in 1819.',
    architecture:
      'The 30 caves are divided into chaitya-grihas (stupa prayer halls with vaulted ribbed ceilings) and viharas (square monastic residences with pillared verandas). Caves 1, 2, 16, and 17 retain vivid tempera murals depicting the Jataka tales and serene images of the Bodhisattva Padmapani.',
    highlights: [
      '30 rock-cut caves carved into a 75-meter basalt horseshoe cliff',
      'World-renowned 5th-century murals of the Bodhisattva Padmapani and Vajrapani',
      'Monolithic horseshoe-arched chaitya windows and sculpted stupas',
      'Earliest surviving masterpieces of classical Indian narrative painting',
    ],
    coverImage: '/encyclopedia/ajanta-caves/1.jpg',
    images: [
      {
        src: '/encyclopedia/ajanta-caves/1.jpg',
        caption: 'Panoramic view of the horseshoe-shaped basalt cliff housing the Ajanta Caves',
      },
      {
        src: '/encyclopedia/ajanta-caves/2.jpg',
        caption: 'Rock-cut facade and colonnaded entrance of a vihara at Ajanta',
      },
      {
        src: '/encyclopedia/ajanta-caves/3.jpg',
        caption: 'Ancient Brahmi script inscription carved into the stone wall at Ajanta',
      },
    ],
  },
  {
    slug: 'ellora-caves',
    name: 'Ellora Caves',
    location: 'Verul, Chhatrapati Sambhajinagar',
    state: 'Maharashtra',
    category: 'Temple & Sacred Site',
    era: '6th–10th century CE',
    unesco: 'UNESCO World Heritage Site (1983)',
    shortDescription:
      'A monumental complex of 34 rock-cut Buddhist, Hindu, and Jain cave temples, anchored by the monolithic Kailasa Temple.',
    overview:
      'Stretching over two kilometers along the Charanandri basalt escarpment, the Ellora Caves embody ancient India’s spirit of religious harmony. Buddhist, Hindu, and Jain sanctuaries sit side by side, culminating in Cave 16—the awe-inspiring Kailasa Temple.',
    history:
      'Carved continuously between roughly 600 and 1000 CE under the Kalachuri, Chalukya, and Rashtrakuta dynasties, the complex includes 12 Buddhist caves (south), 17 Hindu caves (center), and 5 Jain caves (north).',
    architecture:
      'Cave 16 (Kailasa Temple), commissioned by Rashtrakuta king Krishna I, is the largest single monolithic rock excavation on Earth—carved top-down out of a single basalt cliff by removing an estimated 200,000 tons of stone to reveal gateways, courtyards, life-size stone elephants, and a towering Dravidian-style shikhara.',
    highlights: [
      'Cave 16 (Kailasa Temple): world’s largest monolithic rock-cut structure',
      '34 caves representing Buddhist, Hindu, and Jain traditions in one site',
      'Cave 10 (Vishvakarma Cave) featuring a soaring vaulted ribbed roof',
      'Intricate Jain frescoes and carvings in Caves 30–34 (Indra Sabha)',
    ],
    coverImage: '/encyclopedia/ellora-caves/1.jpg',
    images: [
      {
        src: '/encyclopedia/ellora-caves/1.jpg',
        caption: 'Carved detail and ceiling artwork inside the Jain caves at Ellora',
      },
      {
        src: '/encyclopedia/ellora-caves/2.jpg',
        caption: 'Multi-tiered rock-cut facade of Buddhist Cave 11 at Ellora',
      },
      {
        src: '/encyclopedia/ellora-caves/3.jpg',
        caption: 'Seated Buddha and arched chaitya hall inside Cave 10 (Vishvakarma Cave)',
      },
    ],
  },
  {
    slug: 'hampi',
    name: 'Hampi (Group of Monuments)',
    location: 'Hampi, Vijayanagara',
    state: 'Karnataka',
    category: 'Heritage & Nature',
    era: '14th–16th century CE (Vijayanagara Empire)',
    unesco: 'UNESCO World Heritage Site (1986)',
    shortDescription:
      'Boulder-strewn ruins of the mighty Vijayanagara Empire along the Tungabhadra River, famous for the Virupaksha Temple and Stone Chariot.',
    overview:
      'Set amidst surreal granite boulder hills and banana plantations along the Tungabhadra River, Hampi preserves the sprawling capital of the Vijayanagara Empire. Over 1,600 surviving monuments—temples, royal enclosures, stepped tanks, and bazaars—are scattered across the landscape.',
    history:
      'Founded in 1336 CE by Harihara I and Bukka Raya I, Vijayanagara grew into one of the richest and largest cities in the world during the 15th and 16th centuries under rulers such as Krishnadevaraya before its sack in 1565 following the Battle of Talikota.',
    architecture:
      'Vijayanagara architecture unites South Indian Dravidian temple towers (gopurams) with ornate granite pillared halls (mandapas) and Indo-Islamic arched pavilions such as the Lotus Mahal. The Vittala Temple houses an iconic monolithic stone chariot and 56 musical granite pillars.',
    highlights: [
      'Active 7th-century-origin Virupaksha Temple with towering 50m gopuram',
      'Vittala Temple complex featuring the iconic Stone Chariot and musical pillars',
      'Royal Enclosure with Elephant Stables, Lotus Mahal, and Queen’s Bath',
      'Dramatic granite boulder terrain overlooking the Tungabhadra River',
    ],
    coverImage: '/encyclopedia/hampi/1.jpg',
    images: [
      {
        src: '/encyclopedia/hampi/1.jpg',
        caption: 'Towering entrance gopuram of the Virupaksha Temple at Hampi',
      },
      {
        src: '/encyclopedia/hampi/2.jpg',
        caption: 'Achyutaraya Temple ruins nestled in the granite boulder valley of Hampi',
      },
      {
        src: '/encyclopedia/hampi/3.jpg',
        caption: 'Vittala Temple complex and ancient colonnaded market street at Hampi',
      },
    ],
  },
  {
    slug: 'mysore-palace',
    name: 'Mysore Palace (Amba Vilas)',
    location: 'Mysuru',
    state: 'Karnataka',
    category: 'Fort & Palace',
    era: '1897–1912 CE (Wodeyar Dynasty)',
    shortDescription:
      'The opulent Indo-Saracenic royal residence of the Wadiyar dynasty in Mysuru, famed for its stained glass, carved teak, and nearly 100,000 evening lights.',
    overview:
      'Located at the heart of Mysuru, Amba Vilas Palace—better known as Mysore Palace—is one of India’s grandest royal palaces and one of its most visited monuments. Every Sunday and during the Dasara festival, its facade glows with nearly 100,000 incandescent bulbs.',
    history:
      'After a fire destroyed the earlier wooden palace in 1897, Maharani Kempananjammanni Devi commissioned British architect Henry Irwin to build the present stone-and-marble palace, completed in 1912 for Maharaja Krishnaraja Wadiyar IV.',
    architecture:
      'A quintessential Indo-Saracenic masterpiece, the three-story gray granite palace features deep pink marble domes, sculpted arches, gilded towers, the breathtaking Kalyana Mantapa (marriage pavilion) with peacock-motif stained glass ceilings, and the sweeping Durbar Hall overlooking the courtyard.',
    highlights: [
      'Illuminated on Sundays and festivals by nearly 100,000 golden lights',
      'Kalyana Mantapa featuring Glasgow stained-glass peacock dome and Belgian tiles',
      'Durbar Hall with carved pillars and historical Wadiyar court murals',
      'Centerpiece of Mysuru’s celebrated ten-day Dasara festival',
    ],
    coverImage: '/encyclopedia/mysore-palace/1.jpg',
    images: [
      {
        src: '/encyclopedia/mysore-palace/1.jpg',
        caption: 'Morning view of the domes and arches of Mysore Palace in Mysuru',
      },
      {
        src: '/encyclopedia/mysore-palace/2.jpg',
        caption: 'The grand Durbar Hall inside Amba Vilas (Mysore) Palace',
      },
      {
        src: '/encyclopedia/mysore-palace/3.jpg',
        caption: 'Ornate painted arches and colonnades inside Mysore Palace',
      },
    ],
  },
  {
    slug: 'meenakshi-temple',
    name: 'Meenakshi Amman Temple',
    location: 'Madurai',
    state: 'Tamil Nadu',
    category: 'Temple & Sacred Site',
    era: '16th–17th century CE (Nayak Reconstruction)',
    shortDescription:
      'A vibrant Dravidian temple complex in Madurai crowned by fourteen towering gopurams covered in thousands of brightly painted stucco sculptures.',
    overview:
      'Situated on the southern bank of the Vaigai River, the Meenakshi Sundareswarar Temple forms the spiritual and urban nucleus of Madurai, one of India’s oldest continuously inhabited cities. Dedicated to Goddess Meenakshi and Lord Shiva, its 14-acre walled compound pulses with daily ritual and music.',
    history:
      'Mentioned in ancient Tamil Sangam literature, the temple’s current monumental form was largely rebuilt and expanded between the 16th and 17th centuries under the Madurai Nayak rulers, notably Thirumalai Nayak.',
    architecture:
      'Fourteen towering pyramidal gopurams—the tallest rising over 50 meters—are densely sculpted with thousands of colorful mythological figures. Inside lie the Golden Lotus Tank (Porthamarai Kulam), pillared mandapas, and the famous Thousand Pillar Hall housing intricately carved granite sculptures and musical pillars.',
    highlights: [
      '14 richly sculpted polychrome gopurams rising up to 52 meters',
      'Ayiram Kaal Mandapam (Hall of a Thousand Pillars) with 985 carved granite columns',
      'Sacred Golden Lotus Tank (Porthamarai Kulam) inside the inner enclosure',
      'Host to Madurai’s grand annual Chithirai Thiruvizha festival',
    ],
    coverImage: '/encyclopedia/meenakshi-temple/1.jpg',
    images: [
      {
        src: '/encyclopedia/meenakshi-temple/1.jpg',
        caption: 'Colorful sculpted gopurams of Meenakshi Amman Temple rising over Madurai',
      },
      {
        src: '/encyclopedia/meenakshi-temple/2.jpg',
        caption: 'Painted ceiling and sculpted colonnade corridor inside Meenakshi Temple',
      },
      {
        src: '/encyclopedia/meenakshi-temple/3.jpg',
        caption: 'Intricately carved granite pillars of the historic 1000-pillar hall',
      },
    ],
  },
  {
    slug: 'brihadeeswarar-temple',
    name: 'Brihadeeswarar Temple',
    location: 'Thanjavur',
    state: 'Tamil Nadu',
    category: 'Temple & Sacred Site',
    era: '1003–1010 CE (Chola Dynasty)',
    unesco: 'UNESCO World Heritage Site (1987, Great Living Chola Temples)',
    shortDescription:
      'A towering 11th-century Chola granite temple in Thanjavur topped by a 66-meter vimana and an 80-ton monolithic stone dome.',
    overview:
      'Also known as Peruvudaiyar Kovil or the Big Temple, Brihadeeswarar Temple was built by Chola Emperor Rajaraja I in Thanjavur and stands as the zenith of Chola architecture, engineering, bronze casting, and stone epigraphy.',
    history:
      'Completed in 1010 CE in just seven years, the temple served as the imperial ceremonial center of the Chola Empire. Hundreds of Tamil inscriptions carved along its base record royal endowments, musicians, dancers, and administrative details.',
    architecture:
      'Built entirely of interlocking granite without mortar, its 66-meter hollow pyramidal vimana (tower) is crowned by an octagonal monolithic capstone weighing roughly 80 tons. In front of the sanctum sits a colossal 25-ton Nandi bull carved from a single block of stone.',
    highlights: [
      '66-meter granite vimana—one of the tallest temple towers in the world',
      '80-ton monolithic granite capstone perched at the summit',
      'Giant monolithic Nandi bull sculpture beneath a pillared pavilion',
      'Detailed Chola frescoes and Tamil inscriptions along the plinth',
    ],
    coverImage: '/encyclopedia/brihadeeswarar-temple/1.jpg',
    images: [
      {
        src: '/encyclopedia/brihadeeswarar-temple/1.jpg',
        caption: 'Brihadeeswarar Temple and its towering 66-meter Chola vimana in Thanjavur',
      },
      {
        src: '/encyclopedia/brihadeeswarar-temple/2.jpg',
        caption: 'Carved elephant relief sculpture on the granite walls of Brihadeeswarar Temple',
      },
      {
        src: '/encyclopedia/brihadeeswarar-temple/3.jpg',
        caption: 'Granite courtyard and Nandi mandapam facing the main sanctum',
      },
    ],
  },
  {
    slug: 'charminar',
    name: 'Charminar',
    location: 'Old City, Hyderabad',
    state: 'Telangana',
    category: 'Monument',
    era: '1591 CE (Qutb Shahi Dynasty)',
    shortDescription:
      'Hyderabad’s iconic 16th-century monument with four grand arches and 56-meter minarets anchoring the historic Laad Bazaar.',
    overview:
      'Literally meaning "Four Minarets," Charminar rises at the crossroads of Hyderabad’s historic Old City. Surrounded by bustling markets such as Laad Bazaar (famous for bangles and pearls) and near Makkah Masjid, it defines Hyderabad’s skyline and cultural identity.',
    history:
      'Built in 1591 CE by Muhammad Quli Qutb Shah, the fifth ruler of the Qutb Shahi dynasty, Charminar marked the founding of the new city of Hyderabad and, according to tradition, celebrated the end of a deadly plague.',
    architecture:
      'Constructed of granite, limestone, mortar, and pulverized marble, the square structure measures 20 meters per side with four 11-meter-wide pointed arches facing the cardinal directions. Four 56-meter-high minarets rise from its corners, each housing 149 winding stairs and a mosque on the top floor.',
    highlights: [
      'Four 56-meter fluted minarets crowned with bulbous Qutb Shahi domes',
      'Four symmetrical pointed arches opening onto historic Old City streets',
      'Second-floor mosque with 45 prayer spaces and open-air gallery views',
      'Surrounded by the centuries-old Laad Bazaar and Makkah Masjid',
    ],
    coverImage: '/encyclopedia/charminar/1.jpg',
    images: [
      {
        src: '/encyclopedia/charminar/1.jpg',
        caption: 'Charminar rising above the historic Old City streets of Hyderabad',
      },
      {
        src: '/encyclopedia/charminar/2.jpg',
        caption: 'Evening view of Charminar and its bustling surrounding bazaar',
      },
      {
        src: '/encyclopedia/charminar/3.jpg',
        caption: 'Close-up of Charminar’s Qutb Shahi arches and ornate stucco balconies',
      },
    ],
  },
  {
    slug: 'konark-sun-temple',
    name: 'Konark Sun Temple',
    location: 'Konark, Puri District',
    state: 'Odisha',
    category: 'Temple & Sacred Site',
    era: 'c. 1250 CE (Eastern Ganga Dynasty)',
    unesco: 'UNESCO World Heritage Site (1984)',
    shortDescription:
      'A 13th-century stone temple shaped like a colossal 24-wheeled chariot of the Sun God Surya along the Bay of Bengal coast.',
    overview:
      'Built near the Bay of Bengal coast in Odisha, the Konark Sun Temple is an extraordinary sculptural achievement of Kalinga architecture. Conceived as the cosmic chariot of the Sun God Surya, its stone wheels double as accurate sundials.',
    history:
      'Commissioned around 1250 CE by King Narasimhadeva I of the Eastern Ganga dynasty, the temple was originally dubbed the "Black Pagoda" by European sailors due to its dark weathered khondalite stone. While the tallest sanctum tower collapsed centuries ago, the massive Jagamohana (audience hall) and chariot base remain intact.',
    architecture:
      'Resting on a high platform pulled by seven carved stone horses, the temple is flanked by twelve pairs of intricately carved 3-meter-high wheels—twenty-four in total—representing hours and months, with spokes casting shadows that tell the time of day.',
    highlights: [
      '24 monumental carved stone chariot wheels functioning as sundials',
      'Seven prancing stone horses pulling Surya’s cosmic chariot eastward',
      'Intricate Kalinga friezes depicting court life, musicians, and wildlife',
      'Masterpiece of 13th-century khondalite stone engineering',
    ],
    coverImage: '/encyclopedia/konark-sun-temple/1.jpg',
    images: [
      {
        src: '/encyclopedia/konark-sun-temple/1.jpg',
        caption: 'The soaring stepped Jagamohana of the Konark Sun Temple in Odisha',
      },
      {
        src: '/encyclopedia/konark-sun-temple/2.jpg',
        caption: '13th-century carved stone elephant guardian at the Konark temple grounds',
      },
      {
        src: '/encyclopedia/konark-sun-temple/3.jpg',
        caption: 'Detailed stone chariot wheel sundial on the base of Konark Sun Temple',
      },
    ],
  },
  {
    slug: 'khajuraho',
    name: 'Khajuraho Group of Monuments',
    location: 'Khajuraho, Chhatarpur',
    state: 'Madhya Pradesh',
    category: 'Temple & Sacred Site',
    era: '950–1050 CE (Chandela Dynasty)',
    unesco: 'UNESCO World Heritage Site (1986)',
    shortDescription:
      'Medieval Hindu and Jain temples celebrated for soaring Nagara-style spires and thousands of expressive sandstone sculptures.',
    overview:
      'Rising across peaceful parkland in Bundelkhand, the Khajuraho Group of Monuments represents the pinnacle of medieval Nagara temple architecture. Around 25 surviving temples out of an original 85 celebrate spiritual devotion, daily life, music, dance, and human vitality.',
    history:
      'Constructed between 950 and 1050 CE under the Chandela Rajput rulers, the temples served both Hindu and Jain communities. Protected by surrounding forests after the dynasty declined, their sculptures remained remarkably well preserved.',
    architecture:
      'Built from buff, pink, and pale yellow sandstone without mortar, temples like Kandariya Mahadeva rise on high platforms with ascending clusters of mini-spires (urushringas) that mimic Mount Kailash. Every surface is alive with sculptures of deities, celestial maidens (apsaras), dancers, and mythological beasts.',
    highlights: [
      'Kandariya Mahadeva Temple with 84 miniature spires clustering around the main shikhara',
      'Coexistence of Hindu and Jain temples built during the same era',
      'Over 800 detailed sandstone sculptures adorning Kandariya Mahadeva alone',
      'Lakshmana, Vishvanatha, and Parsvanatha temples across Western and Eastern groups',
    ],
    coverImage: '/encyclopedia/khajuraho/1.jpg',
    images: [
      {
        src: '/encyclopedia/khajuraho/1.jpg',
        caption: 'Kandariya Mahadeva Temple spires in the Western Group at Khajuraho',
      },
      {
        src: '/encyclopedia/khajuraho/2.jpg',
        caption: 'Sandstone shikharas and sculpted facades of the Western Group of Temples',
      },
      {
        src: '/encyclopedia/khajuraho/3.jpg',
        caption: 'Elevated sandstone temple complex framed by Khajuraho’s landscaped lawns',
      },
    ],
  },
  {
    slug: 'victoria-memorial',
    name: 'Victoria Memorial',
    location: 'Maidan, Kolkata',
    state: 'West Bengal',
    category: 'Monument',
    era: '1906–1921 CE (Indo-Saracenic Revival)',
    shortDescription:
      'A grand white Makrana marble monument and museum set amid lush gardens at the edge of the Maidan in Kolkata.',
    overview:
      'Surrounded by 64 acres of manicured gardens and reflecting pools beside the Maidan in Kolkata, the Victoria Memorial is one of eastern India’s most iconic landmarks. Today it operates as a major museum housing paintings, manuscripts, arms, and historical galleries.',
    history:
      'Conceived in 1901 by Viceroy Lord Curzon following the death of Queen Victoria, the building was designed by Sir William Emerson and funded through public subscriptions across India. Constructed between 1906 and 1921, it opened to the public in 1921.',
    architecture:
      'Built using the same Makrana white marble as the Taj Mahal, the building combines neoclassical symmetry with Mughal domes, chhatris, and arched verandas. Its central dome rises 56 meters and is crowned by a rotating 5-meter bronze Angel of Victory.',
    highlights: [
      'Constructed of gleaming Makrana white marble from Rajasthan',
      '56-meter central dome topped by a revolving bronze Angel of Victory',
      '25 museum galleries displaying rare historical art and artifacts',
      '64 acres of formal gardens and fountains along Kolkata’s Maidan',
    ],
    coverImage: '/encyclopedia/victoria-memorial/1.jpg',
    images: [
      {
        src: '/encyclopedia/victoria-memorial/1.jpg',
        caption: 'White Makrana marble facade and central dome of Victoria Memorial in Kolkata',
      },
      {
        src: '/encyclopedia/victoria-memorial/2.jpg',
        caption: 'Bronze Angel of Victory atop the central dome of Victoria Memorial',
      },
      {
        src: '/encyclopedia/victoria-memorial/3.jpg',
        caption: 'South marble facade and domed towers of the Victoria Memorial',
      },
    ],
  },
  {
    slug: 'sanchi-stupa',
    name: 'Great Stupa at Sanchi',
    location: 'Sanchi, Raisen District',
    state: 'Madhya Pradesh',
    category: 'Temple & Sacred Site',
    era: '3rd century BCE – 1st century CE (Mauryan & Satavahana)',
    unesco: 'UNESCO World Heritage Site (1989)',
    shortDescription:
      'One of the oldest stone structures in India, founded by Emperor Ashoka and crowned by four elaborately carved torana gateways.',
    overview:
      'Atop a quiet hill near Bhopal, the Great Stupa at Sanchi is India’s oldest surviving Buddhist sanctuary. Built to house relics of the Buddha, its hemispherical stone dome and richly carved gateways trace the earliest flowering of Buddhist stone narrative art.',
    history:
      'Originally commissioned in brick by Mauryan Emperor Ashoka in the 3rd century BCE alongside an inscribed Ashoka Pillar, the stupa was enlarged and encased in stone during the Shunga period, and its four iconic stone gateways (toranas) were carved by Satavahana artisans in the 1st century BCE.',
    architecture:
      'Stupa No. 1 features a 16-meter-high hemispherical dome (anda) topped by a square railing (harmika) and triple umbrella spire (chhatra). Surrounding it is a stone balustrade (vedika) entered through four monumental toranas covered in reliefs illustrating scenes from the Buddha’s life and Jataka stories using symbolic motifs.',
    highlights: [
      'Founded by Emperor Ashoka in the 3rd century BCE',
      'Four sandstone toranas featuring detailed narrative reliefs without human depictions of Buddha',
      'Ashoka Pillar capital base featuring the four-lion motif adopted as India’s emblem',
      'Hilltop complex of stupas, monasteries, and Gupta-era temples',
    ],
    coverImage: '/encyclopedia/sanchi-stupa/1.jpg',
    images: [
      {
        src: '/encyclopedia/sanchi-stupa/1.jpg',
        caption: 'East Gateway (Torana) and stone dome of Stupa No. 1 at Sanchi Hill',
      },
      {
        src: '/encyclopedia/sanchi-stupa/2.jpg',
        caption: 'Carved stone panel depicting veneration of the Ashoka Pillar on Stupa 3',
      },
      {
        src: '/encyclopedia/sanchi-stupa/3.jpg',
        caption: 'Intricate narrative carvings along the Northern Gateway of the Great Stupa',
      },
    ],
  },
  {
    slug: 'varanasi-ghats',
    name: 'Varanasi Ghats',
    location: 'Varanasi',
    state: 'Uttar Pradesh',
    category: 'Heritage & Nature',
    era: 'Ancient to 18th century CE',
    shortDescription:
      'Over eighty stone-stepped riverfront embankments lining the sacred Ganges River in Varanasi, hosting timeless dawn prayers and evening Ganga Aarti.',
    overview:
      'Stretching nearly seven kilometers along the western crescent bank of the Ganges River, the Varanasi Ghats form the living heart of one of the world’s oldest continuously inhabited cities. Every day, pilgrims, musicians, and travelers gather along the stone steps for sunrise rituals, boat rides, and evening lamp ceremonies.',
    history:
      'While Varanasi’s sacred riverfront traditions date back over two millennia, most of the present stone ghats—such as Dashashwamedh, Assi, and Ahilya Ghat—were rebuilt in stone during the 18th century under Maratha rulers including the Peshwas, Scindias, and Ahilyabai Holkar.',
    architecture:
      'More than 80 interconnected ghats descend down broad sandstone steps into the river, backed by historic palaces, shrines, and slender minarets. Each ghat has a distinct character—from the ceremonial Ganga Aarti at Dashashwamedh Ghat to the scholarly heritage of Tulsi Ghat and serene morning views from Assi Ghat.',
    highlights: [
      'Over 80 historic stone ghats curving along the sacred Ganges crescent',
      'Evening Ganga Aarti ceremony with brass lamps and chants at Dashashwamedh Ghat',
      '18th-century riverfront palaces built by Maratha and Rajput patrons',
      'Iconic sunrise wooden boat views of Varanasi’s ancient skyline',
    ],
    coverImage: '/encyclopedia/varanasi-ghats/1.jpg',
    images: [
      {
        src: '/encyclopedia/varanasi-ghats/1.jpg',
        caption: 'Ahilya Ghat and historic sandstone riverfront buildings along the Ganges in Varanasi',
      },
      {
        src: '/encyclopedia/varanasi-ghats/2.jpg',
        caption: 'Assi Ghat along the Ganges shoreline in Varanasi',
      },
      {
        src: '/encyclopedia/varanasi-ghats/3.jpg',
        caption: 'Historic Manikarnika Ghat along Varanasi’s sacred riverfront',
      },
    ],
  },
  {
    slug: 'dal-lake',
    name: 'Dal Lake',
    location: 'Srinagar',
    state: 'Jammu & Kashmir',
    category: 'Heritage & Nature',
    era: 'Natural & Mughal Garden Heritage',
    shortDescription:
      'Srinagar’s shimmering Himalayan urban lake famed for carved cedar houseboats, gliding shikaras, floating gardens, and Mughal shoreline gardens.',
    overview:
      'Cradled by snow-dusted peaks of the Pir Panjal and Zabarwan ranges in Srinagar, Dal Lake is renowned as the "Jewel in the Crown of Kashmir." Its mirror-like waters host vibrant floating vegetable markets, colorful wooden shikara boats, and centuries-old Mughal gardens along its shores.',
    history:
      'Known since ancient chronicles as Mahasarit, Dal Lake flourished during the Mughal era when Emperors Akbar, Jahangir, and Shah Jahan laid out terraced gardens such as Shalimar Bagh and Nishat Bagh overlooking its waters. Ornate cedar houseboats proliferated in the 19th and 20th centuries.',
    architecture:
      'Beyond natural wetlands and willow-lined islands (Char Chinar), the lake features intricate human-built water life: hand-carved walnut and deodar wood houseboats, floating rad (hydroponic) gardens built from lake reeds, and historic Mughal stone terraces with cascading water chutes.',
    highlights: [
      'Traditional carved cedar houseboats and colorful wooden shikara rides',
      'Early morning floating vegetable and flower market on the lake',
      'Adjacent Mughal terraced gardens: Shalimar Bagh, Nishat Bagh, and Chashme Shahi',
      'Iconic Char Chinar island framed by four ancient chinar trees and mountain peaks',
    ],
    coverImage: '/encyclopedia/dal-lake/1.jpg',
    images: [
      {
        src: '/encyclopedia/dal-lake/1.jpg',
        caption: 'Dal Lake waters with Himalayan mountains and Hazratbal shoreline in Srinagar',
      },
      {
        src: '/encyclopedia/dal-lake/2.jpg',
        caption: 'Panoramic view across Dal Lake and the surrounding Srinagar valley peaks',
      },
      {
        src: '/encyclopedia/dal-lake/3.jpg',
        caption: 'Traditional wooden shikara resting on the calm waters of Dal Lake',
      },
    ],
  },
  // ── Indian Food ─────────────────────────────────────────────────────────────
  {
    slug: 'biryani',
    name: 'Biryani',
    location: 'Hyderabad, Lucknow, Kolkata & Malabar',
    state: 'Pan-India Culinary Heritage',
    category: 'Indian Food',
    era: 'Mughal, Nizami & Regional Traditions',
    unesco: 'Iconic Indian Mixed Rice Dish',
    shortDescription:
      'A fragrant, slow-cooked layered rice dish made with aged basmati rice, whole spices, saffron, herbs, and marinated meats or vegetables.',
    overview:
      'Biryani is one of India’s most beloved culinary treasures, celebrated across the country in distinct regional styles. Prepared by layering par-boiled aromatic basmati rice with spiced meat, paneer, or vegetables and slow-sealing the pot ("dum"), every region brings its own signature balance of fragrance, heat, and richness.',
    history:
      'Derived from the Persian word "birian" (fried before cooking), biryani evolved in royal kitchens across the Indian subcontinent. Mughal courts in Delhi and Awadh (Lucknow) refined the slow-cooked "dum pukht" technique, while the Nizams of Hyderabad created the famous kacchi yakhni biryani, and coastal ports like Kozhikode in Kerala crafted Malabar biryani using short-grain kaima rice.',
    architecture:
      'Key ingredients include long-grain basmati rice, caramelized onions (birista), yogurt, mint, coriander, saffron-infused milk, ghee, and whole spices such as cardamom, cloves, cinnamon, bay leaf, and star anise. Hyderabadi biryani pairs spicy marinated meat with tangy mirchi ka salan and cool raita; Lucknowi biryani uses delicate floral kewra water; Kolkata biryani famously includes golden spiced potatoes.',
    highlights: [
      'Hyderabadi Dum Biryani slow-cooked in a dough-sealed handi with saffron and fried onions',
      'Awadhi (Lucknowi) Biryani prized for delicate spice infusions and tender yakhni stock',
      'Kolkata Biryani featuring fragrant rice, meat, boiled egg, and spiced potato',
      'Malabar Thalassery Biryani made with short-grain jeerakasala (kaima) rice and cashews',
    ],
    coverImage: '/encyclopedia/biryani/1.jpg',
    images: [
      {
        src: '/encyclopedia/biryani/1.jpg',
        caption: 'Steaming plate of Hyderabadi Chicken Dum Biryani garnished with saffron rice and spices',
      },
      {
        src: '/encyclopedia/biryani/2.jpg',
        caption: 'Lucknowi Mutton Matka Dum Biryani slow-cooked in a sealed earthen pot',
      },
      {
        src: '/encyclopedia/biryani/3.jpg',
        caption: 'Traditional Hyderabadi Dum Biryani served with layered aromatic basmati grains',
      },
    ],
  },
  {
    slug: 'south-indian-food',
    name: 'South Indian Food (Meals & Thali)',
    location: 'Chennai, Bengaluru, Kochi & Hyderabad',
    state: 'Tamil Nadu, Kerala, Karnataka, Andhra & Telangana',
    category: 'Indian Food',
    era: 'Ancient Sangam to Modern Culinary Tradition',
    unesco: 'Traditional Banana-Leaf & Grain Cuisine',
    shortDescription:
      'A vibrant culinary tradition centered on steamed rice, fermented lentil-rice dishes, tangy sambar, peppery rasam, coconut chutneys, and banana-leaf feasts.',
    overview:
      'South Indian cuisine spans the five southern states of Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, and Telangana. Celebrated for light, easily digestible fermented breakfasts alongside rich midday banana-leaf meals (Sadhya / Bhojanam), it balances tamarind tang, roasted lentils, curry leaves, mustard seeds, coconut, and aromatic spices.',
    history:
      'Rooted in ancient Sangam-era texts and temple traditions where balanced vegetarian meals ("naivedyam") were offered and shared with communities, South Indian cooking perfected natural fermentation techniques long before modern refrigeration—turning rice and black gram (urad dal) into airy idlis, crisp dosas, and fluffy appams.',
    architecture:
      'A classic South Indian vegetarian meal served on a fresh plantain leaf begins with steamed rice and ghee topped with paruppu (lentils), followed sequentially by sambar (lentil-vegetable stew), rasam (tamarind-pepper soup), kootu, poriyal (stir-fried vegetables), crispy appalam (papad), pickle, curd rice, and sweet payasam—often finished with frothy brass-tumbler South Indian filter coffee.',
    highlights: [
      'Traditional banana-leaf Sadhya and temple meals served in a specific flavor sequence',
      'Signature fermented breakfasts: idli, dosa, uttapam, appam, and medu vada',
      'Distinct regional profiles: fiery Andhra gunpowders, creamy Kerala coconut stews, Udupi vegetarian classics, and Chettinad spice blends',
      'Iconic decoction-brewed South Indian filter coffee served in a stainless-steel davara tumbler',
    ],
    coverImage: '/encyclopedia/south-indian-food/1.jpg',
    images: [
      {
        src: '/encyclopedia/south-indian-food/1.jpg',
        caption: 'Classic South Indian Thali featuring steamed rice, sambar, rasam, curries, curd, and papad',
      },
      {
        src: '/encyclopedia/south-indian-food/2.jpg',
        caption: 'Traditional South Indian vegetarian meal spread served with poori, rice, and chutneys',
      },
      {
        src: '/encyclopedia/south-indian-food/3.jpg',
        caption: 'South Indian feast plated on a fresh green banana leaf with multiple curries and sides',
      },
    ],
  },
  {
    slug: 'idli',
    name: 'Idli',
    location: 'Chennai, Udupi, Madurai & Bengaluru',
    state: 'Tamil Nadu, Karnataka & South India',
    category: 'Indian Food',
    era: 'Early Medieval to Modern Era',
    unesco: 'WHO-Recognized Healthy Fermented Breakfast',
    shortDescription:
      'Soft, pillowy steamed cakes made from a naturally fermented batter of parboiled rice and husked black gram (urad dal), served hot with sambar and chutneys.',
    overview:
      'Idli is the quintessential comfort breakfast of South India and one of the healthiest steamed dishes in the world. Naturally oil-free, light, and rich in probiotics from overnight fermentation, soft white idlis pair effortlessly with steaming vegetable sambar and freshly ground coconut, tomato, or mint chutneys.',
    history:
      'References to an early lentil-based precursor ("iddalige") appear in 10th-century Kannada literature such as Sivakotiacharya’s Vaddaradhane, while Tamil texts from the 17th century mention "ittali." Over centuries, wet-grinding parboiled rice and urad dal and steaming the airy batter in perforated moulds became a daily staple across southern households and tiffin halls.',
    architecture:
      'Making classic idli starts by soaking parboiled idli rice and split urad dal separately (often with a pinch of fenugreek seeds), grinding them into a smooth, airy batter, and fermenting it overnight until doubled in volume. Spoonfuls are poured into greased concave idli plates and steamed for 8–10 minutes. Famous variants include Mallige (jasmine-soft) Idli, Thatte (plate) Idli, Rava Idli, and Kanchipuram spiced idli.',
    highlights: [
      '100% steamed, zero-oil dish naturally leavened through overnight lactic fermentation',
      'Served with hot lentil-tamarind sambar and fresh coconut chutney',
      'Beloved regional variants: Bengaluru Thatte Idli, Kanchipuram Kovil Idli, and MTR-born Rava Idli',
      'Celebrated worldwide on 30 March as World Idli Day',
    ],
    coverImage: '/encyclopedia/idli/1.jpg',
    images: [
      {
        src: '/encyclopedia/idli/1.jpg',
        caption: 'Steamed white idlis served alongside hot sambar and fresh coconut chutney',
      },
      {
        src: '/encyclopedia/idli/2.jpg',
        caption: 'Perforated stainless-steel idli steaming plate with freshly cooked idlis',
      },
      {
        src: '/encyclopedia/idli/3.jpg',
        caption: 'Core ingredients for idli batter: rice, husked black gram (urad dal), and fenugreek seeds',
      },
    ],
  },
  {
    slug: 'vada',
    name: 'Medu Vada (Vada)',
    location: 'South India & Udupi Tiffin Houses',
    state: 'Tamil Nadu, Karnataka, Kerala & Andhra Pradesh',
    category: 'Indian Food',
    era: 'Ancient Sangam to Modern Era',
    unesco: 'Classic Savory Lentil Fritter',
    shortDescription:
      'Golden, crispy ring-shaped savory doughnuts crafted from whipped black gram (urad dal) batter studded with black pepper, curry leaves, and ginger.',
    overview:
      'Known as Medu Vada (soft-centered vada) in Karnataka, Ulundu Vadai in Tamil Nadu, and Garelu in Andhra Pradesh, vada is the crispy counterpart to soft idli on every South Indian breakfast plate. Its crackly golden crust gives way to a remarkably airy, spongy interior.',
    history:
      'Lentil fritters known as "vataka" appear in ancient Sanskrit culinary texts and Sangam-era Tamil literature ("vadai"). Traditionally prepared for festivals, weddings, and temple offerings, medu vada became an everyday breakfast favorite alongside idli and pongal in 20th-century Udupi restaurants.',
    architecture:
      'Whole or split skinless urad dal is soaked, drained, and ground with minimal water until thick and fluffy like whipped cream. Finely chopped green chilies, ginger, crushed black peppercorns, cumin, and curry leaves are folded in, shaped by hand into rings with a center hole for even frying, and deep-fried until crisp—served with coconut chutney, dipped in sambar (Sambar Vada), or soaked in spiced yogurt (Dahi Vada / Thayir Vadai).',
    highlights: [
      'Signature doughnut ring shape ensures crisp edges and an airy, cooked center',
      'Flavored with crushed black pepper, curry leaves, ginger, and green chilies',
      'Classic companion to idli ("Idli-Vada") and Ven Pongal at South Indian tiffin centers',
      'Popular variations include Sambar Vada, Curd Vada (Thayir Vadai), and crispy Masala Dal Vada',
    ],
    coverImage: '/encyclopedia/vada/1.jpg',
    images: [
      {
        src: '/encyclopedia/vada/1.jpg',
        caption: 'Golden crispy Medu Vada served with coconut chutney and tangy sambar',
      },
      {
        src: '/encyclopedia/vada/2.jpg',
        caption: 'Freshly fried Medu Vadas showing the classic ring shape and crisp lentil crust',
      },
      {
        src: '/encyclopedia/vada/3.jpg',
        caption: 'Traditional South Indian Medu Vada platter with sambar and dual chutneys',
      },
    ],
  },
  {
    slug: 'masala-dosa',
    name: 'Masala Dosa',
    location: 'Udupi, Mangaluru, Bengaluru & Chennai',
    state: 'Karnataka, Tamil Nadu & Pan-India',
    category: 'Indian Food',
    era: 'Medieval South Indian & 20th-Century Udupi Evolution',
    unesco: 'Global Icon of South Indian Cuisine',
    shortDescription:
      'A paper-thin, golden-crisp fermented rice-and-lentil crepe folded around a fragrant turmeric-spiced potato and onion filling.',
    overview:
      'Masala Dosa is one of India’s most famous dishes worldwide—a golden, lacy, fermented crepe smeared lightly with ghee or red garlic chutney and filled with comforting tempered potato palya. Served piping hot with sambar and coconut chutney, it offers an irresistible contrast of crisp edges and soft spiced filling.',
    history:
      'While plain "dosai" has been recorded in Tamil Sangam literature and 12th-century Kannada texts (Manasollasa), the potato-stuffed Masala Dosa rose to fame in the early 20th century through Udupi Brahmin hoteliers in Karnataka and Mumbai, quickly becoming a staple across India.',
    architecture:
      'Fermented rice, urad dal, and chana dal batter is ladled onto a scorching cast-iron tawa and swirled into a wide thin disc drizzled with oil or ghee until crisp. Inside goes a tempering of mustard seeds, urad dal, curry leaves, green chilies, turmeric, onions, and mashed boiled potatoes. Iconic styles include Mysore Masala Dosa (slathered with spicy red chutney), Bengaluru Benne (butter) Dosa, and Paper Roast Dosa.',
    highlights: [
      'Crispy golden crepe made from naturally fermented rice and urad dal batter',
      'Filled with turmeric-and-mustard-tempered spiced potato masala',
      'Beloved regional styles: Mysore Masala Dosa, Davangere Benne Dosa, and Paper Dosa',
      'Served with coconut chutney, tomato chutney, and hot vegetable sambar',
    ],
    coverImage: '/encyclopedia/masala-dosa/1.jpg',
    images: [
      {
        src: '/encyclopedia/masala-dosa/1.jpg',
        caption: 'Golden crisp Masala Dosa served with coconut chutney, tomato chutney, and sambar',
      },
      {
        src: '/encyclopedia/masala-dosa/2.jpg',
        caption: 'Extra-long crispy Paper Masala Dosa rolled on a serving plate',
      },
      {
        src: '/encyclopedia/masala-dosa/3.jpg',
        caption: 'Madras special Masala Dosa accompanied by traditional South Indian sides',
      },
    ],
  },
  // ── Currency (Coins & Notes) ────────────────────────────────────────────────
  {
    slug: 'indian-coins',
    name: 'Coins of India (Indian Rupee Coins)',
    location: 'Mumbai, Kolkata, Hyderabad & Noida Mints',
    state: 'Republic of India',
    category: 'Currency (Coins & Notes)',
    era: '6th century BCE – Present (Modern Decimal & Grain Series)',
    unesco: 'Official Coinage of India (INR / ₹)',
    shortDescription:
      'From ancient punch-marked silver karshapanas and Sher Shah Suri’s Rupiya to modern ₹1, ₹2, ₹5, ₹10, and ₹20 coins minted across four Indian government mints.',
    overview:
      'Indian coinage spans more than two and a half millennia of economic and artistic history. Today, circulating Indian rupee coins in denominations of ₹1, ₹2, ₹5, ₹10, and ₹20 are issued by the Government of India under the Coinage Act and feature the Lion Capital of Ashoka emblem alongside accessible tactile designs.',
    history:
      'India was among the earliest civilizations to mint coins around the 6th century BCE with silver punch-marked karshapanas, followed by Kushan gold dinars, Gupta coinage, and Sher Shah Suri’s 178-grain silver "Rupiya" in the 16th century. After independence in 1947, India introduced Republic coinage in 1950 and shifted to the decimal system (1 Rupee = 100 Paise) in 1957.',
    architecture:
      'Modern circulating coins include ferritic stainless steel ₹1, ₹2, and ₹5 coins, nickel-brass ₹5 coins, and bi-metallic ₹10 and 12-sided dodecagonal ₹20 coins (2019 Grain/Stylized Crops series designed with visually impaired friendly rims). Every Indian coin carries a tiny mint mark beneath the year: a diamond for Mumbai, a star for Hyderabad, a dot for Noida, and no mark for Kolkata.',
    highlights: [
      'Circulating denominations: ₹1, ₹2, ₹5, ₹10 (bi-metallic), and ₹20 (12-sided bi-metallic)',
      'Obverse features the Lion Capital of Ashoka with "Satyameva Jayate" in Devanagari',
      'Four official India Government Mints identifiable by mint marks (Mumbai ◆, Hyderabad ★, Noida ●, Kolkata none)',
      '2019 Grain Series designed by NID with wheat/grain motifs and tactile edges for accessibility',
    ],
    coverImage: '/encyclopedia/indian-coins/1.jpg',
    images: [
      {
        src: '/encyclopedia/indian-coins/1.jpg',
        caption: 'Collection of commemorative and circulating 5 Rupee coins of India',
      },
      {
        src: '/encyclopedia/indian-coins/2.png',
        caption: 'India’s 12-sided bi-metallic 20 Rupee coin from the 2019 Grain Series',
      },
      {
        src: '/encyclopedia/indian-coins/3.jpg',
        caption: 'Historic Republic of India proof coin set showcasing classic Indian decimal coinage',
      },
    ],
  },
  {
    slug: 'indian-banknotes',
    name: 'Banknotes of India (Indian Rupee Notes)',
    location: 'Reserve Bank of India (RBI), Mumbai',
    state: 'Republic of India',
    category: 'Currency (Coins & Notes)',
    era: '1996–Present (Mahatma Gandhi Series & New Series)',
    unesco: 'Official Paper Currency of India (INR / ₹)',
    shortDescription:
      'Color-coded Indian Rupee banknotes issued by the Reserve Bank of India (₹10 to ₹500), pairing Mahatma Gandhi’s portrait with India’s iconic heritage monuments.',
    overview:
      'Banknotes of the Indian rupee are issued exclusively by the Reserve Bank of India (RBI) across circulating denominations of ₹10, ₹20, ₹50, ₹100, ₹200, and ₹500 (along with ₹1 notes issued by the Ministry of Finance). Each note in the Mahatma Gandhi New Series is printed in a distinct color and size and celebrates a famous Indian cultural landmark on the reverse.',
    history:
      'Paper currency in India began in the late 18th century with private banks before the British Crown passed the Paper Currency Act of 1861. After the RBI was founded in 1935, it took over note issuance in 1938. The iconic Mahatma Gandhi Series debuted in 1996, followed by the redesigned Mahatma Gandhi New Series starting in 2016 with enhanced anti-counterfeiting features and the ₹ symbol.',
    architecture:
      'Each denomination has a signature motif and color: ₹10 (Chocolate Brown – Konark Sun Temple), ₹20 (Greenish Yellow – Ellora Caves), ₹50 (Fluorescent Blue – Hampi Stone Chariot), ₹100 (Lavender – Rani ki Vav), ₹200 (Bright Yellow – Sanchi Stupa), and ₹500 (Stone Grey – Red Fort). Security features include micro-lettering, a color-shifting windowed security thread, Mahatma Gandhi watermark, electrotype number, Swachh Bharat logo, and 15-language panel.',
    highlights: [
      'Reverse motifs showcase India’s heritage: Konark (₹10), Ellora (₹20), Hampi (₹50), Rani ki Vav (₹100), Sanchi Stupa (₹200), and Red Fort (₹500)',
      'Distinct colors, graduated sizes, and raised intaglio bleed lines for the visually impaired',
      'Language panel displaying the denomination in 15 regional Indian languages plus Hindi and English',
      'Printed on 100% cotton rag substrate with latent images, micro-text, and color-shifting security threads',
    ],
    coverImage: '/encyclopedia/indian-banknotes/1.jpg',
    images: [
      {
        src: '/encyclopedia/indian-banknotes/1.jpg',
        caption: 'Stone Grey ₹500 Indian Rupee banknote (Mahatma Gandhi New Series, obverse)',
      },
      {
        src: '/encyclopedia/indian-banknotes/2.jpg',
        caption: 'Bright Yellow ₹200 Indian Rupee banknote featuring Mahatma Gandhi and the Ashoka Pillar',
      },
      {
        src: '/encyclopedia/indian-banknotes/3.png',
        caption: 'Lavender ₹100 banknote reverse depicting UNESCO-listed Rani ki Vav stepwell in Gujarat',
      },
    ],
  },
  // ── Rivers of India ─────────────────────────────────────────────────────────
  {
    slug: 'ganga-river',
    name: 'Ganga (Ganges) River',
    location: 'Gangotri Glacier (Uttarakhand) to Bay of Bengal',
    state: 'Uttarakhand, UP, Bihar, Jharkhand & West Bengal',
    category: 'Rivers of India',
    era: '2,525 km · Indo-Gangetic Basin',
    unesco: 'National River of India',
    shortDescription:
      'India’s longest and most sacred river, flowing 2,525 kilometers from the Himalayan ice cave at Gaumukh across the fertile northern plains to the Sundarbans delta.',
    overview:
      'The Ganga (Ganges) is the spiritual, cultural, and agricultural lifeline of northern India. Supporting over 400 million people across its basin, the river is revered across India as "Ganga Maa" and nourishes one of the most densely populated fertile plains on Earth.',
    history:
      'Since Vedic times, great cities and kingdoms—from Hastinapur, Kannauj, and Varanasi to Pataliputra (Patna)—flourished along the Ganga’s banks. Ancient pilgrims, scholars, and trade fleets navigated its waters for millennia, shaping Indian philosophy, architecture, and riverfront ghat traditions.',
    architecture:
      'Born as the Bhagirathi at Gaumukh (Gangotri Glacier) in Uttarakhand, it unites with the Alaknanda at Devprayag to formally become the Ganga. Descending onto the plains at Haridwar, it receives major tributaries including the Yamuna (at Prayagraj’s Triveni Sangam), Gomti, Ghaghara, Gandak, Son, and Kosi before branching into the Hooghly and Padma to form the vast Sundarbans mangrove delta.',
    highlights: [
      'Originates at Gangotri Glacier and forms at the sacred Devprayag confluence',
      'Flows 2,525 km across 5 Indian states to the world’s largest delta (Sundarbans)',
      'Home to the endangered Ganges River Dolphin (India’s National Aquatic Animal)',
      'Hosts major pilgrimage cities including Rishikesh, Haridwar, Prayagraj, and Varanasi',
    ],
    coverImage: '/encyclopedia/ganga-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/ganga-river/1.jpg',
        caption: 'Glacial headwaters of the Bhagirathi (upper Ganga) flowing through Gangotri in the Himalayas',
      },
      {
        src: '/encyclopedia/ganga-river/2.jpg',
        caption: 'Devprayag, where the turquoise Alaknanda and glacial Bhagirathi merge to form the Ganga',
      },
      {
        src: '/encyclopedia/ganga-river/3.jpg',
        caption: 'The wide sacred Ganga flowing past the historic riverfront ghats of Varanasi',
      },
    ],
  },
  {
    slug: 'yamuna-river',
    name: 'Yamuna River',
    location: 'Yamunotri Glacier (Uttarakhand) to Prayagraj',
    state: 'Uttarakhand, Himachal, Haryana, Delhi & Uttar Pradesh',
    category: 'Rivers of India',
    era: '1,376 km · Longest Tributary of the Ganga',
    unesco: 'Sacred River of the Indo-Gangetic Plain',
    shortDescription:
      'The longest and largest tributary of the Ganga, flowing 1,376 kilometers past Delhi, Vrindavan, Mathura, and the Taj Mahal in Agra to Triveni Sangam.',
    overview:
      'Originating high in the Garhwal Himalayas at Yamunotri, the Yamuna flows southward and eastward alongside the Ganga, shaping the fertile Doab plain and passing India’s national capital Delhi, sacred Krishna heritage towns Mathura and Vrindavan, and the Taj Mahal at Agra.',
    history:
      'Known in ancient texts as Kalindi, the Yamuna holds deep cultural resonance in Indian tradition and Mughal history. Emperors Babur, Akbar, and Shah Jahan built riverside palaces and gardens—most famously the Red Fort and Taj Mahal—along its banks.',
    architecture:
      'Rising at an elevation of 6,387 meters near Banderpooch peak in Uttarkashi, the Yamuna receives major tributaries including the Tons (its largest Himalayan tributary), Chambal, Sindh, Betwa, and Ken. After traveling 1,376 km, it merges with the Ganga at the sacred Triveni Sangam in Prayagraj.',
    highlights: [
      'Longest tributary of the Ganga at 1,376 km',
      'Flows directly behind the Taj Mahal in Agra and past Delhi’s Red Fort',
      'Major tributaries include the Tons, Chambal, Betwa, and Ken rivers',
      'Meets the Ganga at Prayagraj’s Triveni Sangam, site of the Kumbh Mela',
    ],
    coverImage: '/encyclopedia/yamuna-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/yamuna-river/1.jpg',
        caption: 'Yamunotri shrine and mountain valley near the Himalayan source of the Yamuna River',
      },
      {
        src: '/encyclopedia/yamuna-river/2.jpg',
        caption: 'Historic Vishram Ghat along the Yamuna River in Mathura',
      },
      {
        src: '/encyclopedia/yamuna-river/3.jpg',
        caption: 'The Yamuna River curving past the white marble Taj Mahal in Agra',
      },
    ],
  },
  {
    slug: 'godavari-river',
    name: 'Godavari River',
    location: 'Trimbakeshwar (Maharashtra) to Bay of Bengal',
    state: 'Maharashtra, Telangana, Chhattisgarh & Andhra Pradesh',
    category: 'Rivers of India',
    era: '1,465 km · Second-Longest River in India',
    unesco: 'Dakshin Ganga (Ganga of the South)',
    shortDescription:
      'India’s second-longest river and longest peninsular river, flowing 1,465 kilometers eastward from the Western Ghats across the Deccan to the Bay of Bengal.',
    overview:
      'Affectionately called "Dakshin Ganga" (Ganga of the South) for its vast length and cultural reverence, the Godavari drains roughly 10% of India’s total geographical area. Its fertile delta in Andhra Pradesh is one of the country’s premier rice-growing regions.',
    history:
      'Celebrated in ancient epics and revered during the twelve-yearly Godavari Pushkaram festival, the river’s banks in Nashik, Paithan, Bhadrachalam, and Rajahmundry have anchored Deccan kingdoms, trade routes, and classical Telugu and Marathi heritage for over two thousand years.',
    architecture:
      'Originating at Brahmagiri mountain near Trimbakeshwar in Nashik district—barely 80 km from the Arabian Sea—the Godavari flows 1,465 km southeast across the Deccan Plateau. Major tributaries include the Pravara, Purna, Manjira, Pranhita, Indravati, and Sabari, before splitting into the Gautami and Vasishta branches at the Dowleswaram Barrage near Rajahmundry.',
    highlights: [
      'Second-longest river in India (1,465 km) and largest peninsular river system',
      'Originates at Trimbakeshwar in the Western Ghats of Maharashtra',
      'Key tributaries include Pranhita, Indravati, Manjira, and Sabari',
      'Spanned by iconic road-cum-rail bridges at Rajahmundry and temple towns like Bhadrachalam',
    ],
    coverImage: '/encyclopedia/godavari-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/godavari-river/1.jpg',
        caption: 'Bridge spanning the broad Godavari River at Bhadrachalam in Telangana',
      },
      {
        src: '/encyclopedia/godavari-river/2.jpg',
        caption: 'Golden sunset reflecting across the Godavari River from Rajahmundry',
      },
      {
        src: '/encyclopedia/godavari-river/3.jpg',
        caption: 'Iconic arch railway bridge crossing the Godavari River at Rajahmundry',
      },
    ],
  },
  {
    slug: 'brahmaputra-river',
    name: 'Brahmaputra River',
    location: 'Angsi Glacier (Tibet) through Arunachal & Assam',
    state: 'Arunachal Pradesh & Assam',
    category: 'Rivers of India',
    era: '2,900+ km total · ~916 km in India',
    unesco: 'Major Trans-Boundary Himalayan River',
    shortDescription:
      'A mighty braided Himalayan river known as Yarlung Tsangpo in Tibet, Siang in Arunachal Pradesh, and Luit/Brahmaputra across the lush Assam Valley.',
    overview:
      'Carrying an immense volume of glacial meltwater and monsoon rainfall, the Brahmaputra is one of the largest rivers in the world by discharge. Widening up to 18 kilometers during monsoon in Assam, it sustains rich tea-growing plains, Kaziranga’s wetlands, and vibrant river-island cultures.',
    history:
      'Revered as the "Son of Brahma" in Indian tradition—and unusually referred to in the masculine gender among Indian rivers—the Brahmaputra shaped the ancient kingdoms of Kamarupa and Ahom in Assam, serving as a vital waterway connecting northeastern India with Bengal.',
    architecture:
      'Originating from the Angsi Glacier near Mount Kailash in Tibet as the Yarlung Tsangpo, the river curves around Namcha Barwa peak to enter Arunachal Pradesh as the Siang/Dihang. Joined by the Dibang and Lohit near Sadiya, it becomes the Brahmaputra, forming Majuli—one of the world’s largest inhabited river islands—before entering Bangladesh as the Jamuna.',
    highlights: [
      'Known by distinct names along its journey: Yarlung Tsangpo, Siang, Brahmaputra, and Jamuna',
      'Encircles Majuli in Assam, famous as one of the world’s largest river islands',
      'Supports Kaziranga National Park’s one-horned rhinoceros wetlands',
      'Spanned by landmark bridges including Bogibeel and Dhola-Sadiya in Northeast India',
    ],
    coverImage: '/encyclopedia/brahmaputra-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/brahmaputra-river/1.jpg',
        caption: 'Wide waters of the Brahmaputra River viewed from Hatisila near Guwahati, Assam',
      },
      {
        src: '/encyclopedia/brahmaputra-river/2.jpg',
        caption: 'Evening sunset glowing over the Brahmaputra River at Dibrugarh, Assam',
      },
      {
        src: '/encyclopedia/brahmaputra-river/3.jpg',
        caption: 'Traditional wooden boatman silhouettes on the Brahmaputra River at dusk in Assam',
      },
    ],
  },
  {
    slug: 'kaveri-river',
    name: 'Kaveri (Cauvery) River',
    location: 'Talakaveri (Kodagu) to Poompuhar (Bay of Bengal)',
    state: 'Karnataka & Tamil Nadu',
    category: 'Rivers of India',
    era: '805 km · Sacred Peninsular River',
    unesco: 'Lifeline & Granary of South India',
    shortDescription:
      'Flowing 805 kilometers from the misty Brahmagiri hills of Kodagu through dramatic waterfalls and the ancient Grand Anicut into Tamil Nadu’s rice delta.',
    overview:
      'Celebrated in Tamil and Kannada poetry as Ponni ("The Golden One"), the Kaveri is one of South India’s most sacred and life-sustaining rivers. It waters coffee-forested hills in Kodagu, historic island towns like Srirangapatna and Srirangam, and the fertile Thanjavur delta.',
    history:
      'Two thousand years ago, Chola king Karikalan built the Grand Anicut (Kallanai) across the Kaveri—one of the oldest water-diversion structures still in use anywhere in the world—turning the Thanjavur delta into South India’s rice bowl and nurturing Chola temple civilization.',
    architecture:
      'Rising at Talakaveri in Karnataka’s Kodagu district, the Kaveri runs 805 km southeast, joined by the Hemavati, Kabini, Bhavani, and Amaravati rivers. Along its course it plunges over the roaring Shivanasamudra and Hogenakkal Falls and encircles three sacred river islands (Srirangapatna, Shivanasamudra, and Srirangam) before meeting the Bay of Bengal at Poompuhar.',
    highlights: [
      'Originates at Talakaveri in the misty Brahmagiri hills of Kodagu, Karnataka',
      'Forms dramatic cascades at Shivanasamudra Falls and Hogenakkal Falls',
      'Chola-era Kallanai (Grand Anicut) dam still irrigates the delta after ~2,000 years',
      'Encircles historic temple islands including Srirangapatna and Srirangam',
    ],
    coverImage: '/encyclopedia/kaveri-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/kaveri-river/1.jpg',
        caption: 'Cascading waters of Shivanasamudra Falls along the Kaveri River in Karnataka',
      },
      {
        src: '/encyclopedia/kaveri-river/2.jpg',
        caption: 'The Kaveri River flowing beneath the railway bridge at historic Srirangapatna',
      },
      {
        src: '/encyclopedia/kaveri-river/3.jpg',
        caption: 'Kallanai (Grand Anicut), the ancient Chola-era stone barrage across the Kaveri',
      },
    ],
  },
  {
    slug: 'narmada-river',
    name: 'Narmada River',
    location: 'Amarkantak Plateau (MP) to Gulf of Khambhat',
    state: 'Madhya Pradesh, Maharashtra & Gujarat',
    category: 'Rivers of India',
    era: '1,312 km · Largest West-Flowing Peninsular River',
    unesco: 'Sacred Rift-Valley River of Central India',
    shortDescription:
      'India’s largest west-flowing peninsular river, carving through the gleaming Marble Rocks of Bhedaghat across 1,312 kilometers into the Arabian Sea.',
    overview:
      'Unlike most major peninsular rivers that flow east to the Bay of Bengal, the Narmada flows westward through a dramatic tectonic rift valley framed by the Vindhya and Satpura ranges. Revered as "Rewa," it is the only major Indian river traditionally circumambulated on foot by pilgrims (Narmada Parikrama).',
    history:
      'Rich in prehistoric fossils and ancient sanctuaries such as Amarkantak, Maheshwar, and Omkareshwar, the Narmada valley preserves millennia of cultural and ecological history, from Stone Age sites along its banks to 18th-century ghats built by Queen Ahilyabai Holkar at Maheshwar.',
    architecture:
      'Rising at Narmada Kund on the Amarkantak Plateau in Madhya Pradesh, the river flows 1,312 km west through deep gorges—most famously the dazzling Dhuandhar Falls and 30-meter-high white Marble Rocks at Bhedaghat near Jabalpur—past Omkareshwar’s island shrine and Sardar Sarovar Dam into the Gulf of Khambhat.',
    highlights: [
      'Largest west-flowing river in peninsular India (1,312 km)',
      'Flows through a rift valley between the Vindhya and Satpura mountain ranges',
      'Carves the iconic white Marble Rocks gorge and Dhuandhar Falls at Bhedaghat',
      'Flows past sacred sites Amarkantak, Omkareshwar island, and Maheshwar ghats',
    ],
    coverImage: '/encyclopedia/narmada-river/1.jpg',
    images: [
      {
        src: '/encyclopedia/narmada-river/1.jpg',
        caption: 'The Narmada River gliding past the towering white Marble Rocks at Bhedaghat, Jabalpur',
      },
      {
        src: '/encyclopedia/narmada-river/2.jpg',
        caption: 'Narmada Kund and temple complex marking the river’s origin at Amarkantak',
      },
      {
        src: '/encyclopedia/narmada-river/3.jpg',
        caption: 'Sacred riverfront temples and ghats on the Narmada at Omkareshwar',
      },
    ],
  },
];
