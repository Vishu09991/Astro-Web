import type { Language } from '@/data/services';

// ShubhAI supplies romanized names. Match documented names and spelling variants
// for display only. Preserve unknown names, including regional observances.
const glossary = {
  tithi: [
    ['प्रतिपदा', 'Pratipada|Prathama|Prathami'], ['द्वितीया', 'Dwitiya|Dvitiya'],
    ['तृतीया', 'Tritiya|Trutiya'], ['चतुर्थी', 'Chaturthi'], ['पंचमी', 'Panchami'],
    ['षष्ठी', 'Shashthi|Shashti'], ['सप्तमी', 'Saptami'], ['अष्टमी', 'Ashtami'],
    ['नवमी', 'Navami'], ['दशमी', 'Dashami|Dasami'], ['एकादशी', 'Ekadashi|Ekadasi'],
    ['द्वादशी', 'Dwadashi|Dvadashi|Dwadasi'], ['त्रयोदशी', 'Trayodashi|Trayodasi'],
    ['चतुर्दशी', 'Chaturdashi|Chaturdasi'], ['पूर्णिमा', 'Purnima|Poornima'],
    ['अमावस्या', 'Amavasya|Amavasai'],
  ],
  paksha: [['शुक्ल पक्ष', 'Shukla|Sukla|Shukla Paksha|Sukla Paksa|शुक्ल|Waxing'], ['कृष्ण पक्ष', 'Krishna|Krishna Paksha|Krsna|Krsna Paksa|कृष्ण|Waning']],
  nakshatra: [
    ['अश्विनी', 'Ashwini|Ashvini'], ['भरणी', 'Bharani'], ['कृत्तिका', 'Krittika|Krithika'],
    ['रोहिणी', 'Rohini'], ['मृगशिरा', 'Mrigashira|Mrigashirsha|Mrigasira'], ['आर्द्रा', 'Ardra'],
    ['पुनर्वसु', 'Punarvasu'], ['पुष्य', 'Pushya'], ['आश्लेषा', 'Ashlesha|Aslesha'],
    ['मघा', 'Magha'], ['पूर्वाफाल्गुनी', 'Purva Phalguni|Poorva Phalguni'],
    ['उत्तराफाल्गुनी', 'Uttara Phalguni'], ['हस्त', 'Hasta'], ['चित्रा', 'Chitra'],
    ['स्वाती', 'Swati|Svati'], ['विशाखा', 'Vishakha|Visakha'], ['अनुराधा', 'Anuradha'],
    ['ज्येष्ठा', 'Jyeshtha|Jyeshta|Jyestha'], ['मूल', 'Mula|Moola'], ['पूर्वाषाढ़ा', 'Purva Ashadha|Poorvashada'],
    ['उत्तराषाढ़ा', 'Uttara Ashadha|Uttarashada'], ['अभिजित्', 'Abhijit'],
    ['श्रवण', 'Shravana|Sravana'], ['धनिष्ठा', 'Dhanishtha|Dhanishta'],
    ['शतभिषा', 'Shatabhisha|Shatabhishak|Shatabhishaj|Satabhisha'], ['पूर्वाभाद्रपदा', 'Purva Bhadrapada|Poorva Bhadrapada'],
    ['उत्तराभाद्रपदा', 'Uttara Bhadrapada'], ['रेवती', 'Revati|Revathi'],
  ],
  yoga: [
    ['विष्कम्भ', 'Vishkambha|Viskambha'], ['प्रीति', 'Priti|Preeti'], ['आयुष्मान्', 'Ayushman'],
    ['सौभाग्य', 'Saubhagya'], ['शोभन', 'Shobhana|Shobhan'], ['अतिगण्ड', 'Atiganda|Atigand'],
    ['सुकर्मा', 'Sukarma|Sukarman'], ['धृति', 'Dhriti|Dhrti'], ['शूल', 'Shula|Sula'],
    ['गण्ड', 'Ganda'], ['वृद्धि', 'Vriddhi|Vridhi'], ['ध्रुव', 'Dhruva'], ['व्याघात', 'Vyaghata'],
    ['हर्षण', 'Harshana'], ['वज्र', 'Vajra'], ['सिद्धि', 'Siddhi'], ['व्यतीपात', 'Vyatipata|Vyatipat'],
    ['वरीयान्', 'Variyan|Variyana|Vareeyana'], ['परिघ', 'Parigha'], ['शिव', 'Shiva|Siva'],
    ['सिद्ध', 'Siddha'], ['साध्य', 'Sadhya'], ['शुभ', 'Shubha|Subha'], ['शुक्ल', 'Shukla|Sukla'],
    ['ब्रह्म', 'Brahma|Brahman'], ['इन्द्र', 'Indra|Aindra'], ['वैधृति', 'Vaidhriti|Vaidhrti'],
  ],
  karana: [
    ['बव', 'Bava'], ['बालव', 'Balava'], ['कौलव', 'Kaulava'], ['तैतिल', 'Taitila|Taitil'],
    ['गर', 'Gara|Garaja'], ['वणिज', 'Vanija|Vanij'], ['विष्टि', 'Vishti|Visti'],
    ['भद्रा', 'Bhadra'], ['शकुनि', 'Shakuni|Sakuni'], ['चतुष्पद', 'Chatushpada|Chatuspada'],
    ['नाग', 'Naga'], ['किंस्तुघ्न', 'Kimstughna|Kinstughna|Kintughna'],
  ],
  vara: [
    ['रविवार', 'Ravi|Ravivara|Ravivar|Sunday'], ['सोमवार', 'Soma|Somavara|Somvar|Monday'],
    ['मंगलवार', 'Mangala|Mangalavara|Mangalvar|Bhauma|Tuesday'], ['बुधवार', 'Budha|Budhavara|Budhvar|Wednesday'],
    ['गुरुवार', 'Guru|Guruvara|Guruvar|Brihaspati|Thursday'], ['शुक्रवार', 'Shukra|Shukravara|Shukravar|Friday'],
    ['शनिवार', 'Shani|Shanivara|Shanivar|Saturday'],
  ],
  rashi: [
    ['मेष', 'Mesha|Aries'], ['वृषभ', 'Vrishabha|Taurus'], ['मिथुन', 'Mithuna|Gemini'],
    ['कर्क', 'Karka|Karkata|Cancer'], ['सिंह', 'Simha|Leo'], ['कन्या', 'Kanya|Virgo'],
    ['तुला', 'Tula|Libra'], ['वृश्चिक', 'Vrishchika|Vrischika|Scorpio'], ['धनु', 'Dhanu|Sagittarius'],
    ['मकर', 'Makara|Capricorn'], ['कुम्भ', 'Kumbha|Aquarius'], ['मीन', 'Meena|Mina|Pisces'],
  ],
  month: [
    ['चैत्र', 'Chaitra'], ['वैशाख', 'Vaishakha|Vaisakha'], ['ज्येष्ठ', 'Jyeshtha|Jyeshta|Jyestha'],
    ['आषाढ़', 'Ashadha|Aashada'], ['श्रावण', 'Shravana|Sravana'], ['भाद्रपद', 'Bhadrapada|Bhadra'],
    ['आश्विन', 'Ashwin|Ashvina|Ashvin'], ['कार्तिक', 'Kartika|Kartik'],
    ['मार्गशीर्ष', 'Margashirsha|Margasirsha|Agrahayana'], ['पौष', 'Pausha|Pousha|Pushya'],
    ['माघ', 'Magha'], ['फाल्गुन', 'Phalguna|Falgun'],
  ],
  period: [
    ['राहुकाल', 'Rahu Kaal|Rahu Kalam|Rahu Kaalam|राहु काल'], ['यमगण्ड', 'Yamaganda|Yama Gandam'],
    ['गुलिक काल', 'Gulika Kaal|Gulika Kalam|Gulika|Gulikai'], ['अभिजित् मुहूर्त', 'Abhijit Muhurat|Abhijit Muhurta|Abhijit'],
    ['ब्रह्म मुहूर्त', 'Brahma Muhurat|Brahma Muhurta'], ['गोधूलि मुहूर्त', 'Godhuli Muhurat|Godhuli Muhurta'],
    ['विजय मुहूर्त', 'Vijaya Muhurat|Vijaya Muhurta'], ['अमृत काल', 'Amrit Kaal|Amrita Kala'],
    ['दुर्मुहूर्त', 'Dur Muhurat|Dur Muhurta|Durmuhurta'], ['वर्ज्य', 'Varjyam|Varjya'],
    ['प्रदोष काल', 'Pradosha Kala|Pradosh Kaal'],
  ],
  samvatsara: [
    ['प्रभव', 'Prabhava'], ['विभव', 'Vibhava'], ['शुक्ल', 'Shukla'], ['प्रमोदूत', 'Pramoduta|Pramodoota'],
    ['प्रजापति', 'Prajapati'], ['अंगिरा', 'Angirasa|Angiras'], ['श्रीमुख', 'Shrimukha|Srimukha'],
    ['भाव', 'Bhava'], ['युवा', 'Yuva'], ['धाता', 'Dhata|Dhatri'], ['ईश्वर', 'Ishvara|Ishwara'],
    ['बहुधान्य', 'Bahudhanya'], ['प्रमाथी', 'Pramathi'], ['विक्रम', 'Vikrama'], ['वृष', 'Vrisha|Vishu'],
    ['चित्रभानु', 'Chitrabhanu'], ['स्वभानु', 'Svabhanu|Swabhanu|Subhanu'], ['तारण', 'Tarana'], ['पार्थिव', 'Parthiva'],
    ['व्यय', 'Vyaya'], ['सर्वजित्', 'Sarvajit'], ['सर्वधारी', 'Sarvadhari'], ['विरोधी', 'Virodhi'],
    ['विकृति', 'Vikriti|Vikruti'], ['खर', 'Khara'], ['नन्दन', 'Nandana'], ['विजय', 'Vijaya'],
    ['जय', 'Jaya'], ['मन्मथ', 'Manmatha'], ['दुर्मुख', 'Durmukha|Durmukhi'], ['हेमलम्बी', 'Hemalambi|Hevilambi'],
    ['विलम्बी', 'Vilambi'], ['विकारी', 'Vikari'], ['शार्वरी', 'Sharvari|Sarvari'], ['प्लव', 'Plava'],
    ['शुभकृत्', 'Shubhakrit|Shubhakruth'], ['शोभकृत्', 'Shobhakrit|Shobhakruth'], ['क्रोधी', 'Krodhi'],
    ['विश्वावसु', 'Vishvavasu|Vishwavasu'], ['पराभव', 'Parabhava'], ['प्लवंग', 'Plavanga'],
    ['कीलक', 'Kilaka|Keelaka'], ['सौम्य', 'Saumya|Soumya'], ['साधारण', 'Sadharana'],
    ['विरोधकृत्', 'Virodhikrit|Virodhikruth'], ['परिधावी', 'Paridhavi'], ['प्रमादी', 'Pramadi|Pramadicha'],
    ['आनन्द', 'Ananda'], ['राक्षस', 'Rakshasa'], ['नल', 'Nala'], ['पिंगल', 'Pingala'],
    ['कालयुक्त', 'Kalayukta|Kalayukti'], ['सिद्धार्थी', 'Siddharthi'], ['रौद्र', 'Raudra|Roudra'],
    ['दुर्मति', 'Durmati'], ['दुन्दुभि', 'Dundubhi'], ['रुधिरोद्गारी', 'Rudhirodgari|Rudhirodgaarin'],
    ['रक्ताक्षी', 'Raktakshi'], ['क्रोधन', 'Krodhana'], ['अक्षय', 'Akshaya'],
  ],
  festival: [
    ['दीपावली', 'Diwali|Deepavali|Dipavali'], ['लक्ष्मी पूजा', 'Lakshmi Puja|Lakshmi Pujan'],
    ['धनतेरस', 'Dhanteras|Dhantrayodashi'], ['नरक चतुर्दशी', 'Naraka Chaturdashi|Narak Chaturdashi'],
    ['गोवर्धन पूजा', 'Govardhan Puja'], ['अन्नकूट', 'Annakut|Annakoot'], ['भाई दूज', 'Bhai Dooj|Bhai Duj'],
    ['छठ पूजा', 'Chhath Puja|Chhat Puja|Chhath'], ['होली', 'Holi'], ['होलिका दहन', 'Holika Dahan'],
    ['मकर संक्रांति', 'Makar Sankranti|Makara Sankranti'], ['वसंत पंचमी', 'Vasant Panchami|Basant Panchami'],
    ['महाशिवरात्रि', 'Maha Shivaratri|Maha Shivratri'], ['मासिक शिवरात्रि', 'Masik Shivaratri|Masik Shivratri'],
    ['राम नवमी', 'Ram Navami|Rama Navami|Shri Ram Navami'], ['हनुमान जयंती', 'Hanuman Jayanti|Hanuman Janmotsav'],
    ['गणेश चतुर्थी', 'Ganesh Chaturthi|Ganesha Chaturthi'], ['संकष्टी चतुर्थी', 'Sankashti Chaturthi|Sankashti'],
    ['विनायक चतुर्थी', 'Vinayaka Chaturthi|Vinayak Chaturthi'], ['कृष्ण जन्माष्टमी', 'Krishna Janmashtami|Shri Krishna Janmashtami'],
    ['जन्माष्टमी', 'Janmashtami'], ['रक्षा बंधन', 'Raksha Bandhan|Raksha Bandhana|Rakhi'],
    ['गुरु पूर्णिमा', 'Guru Purnima|Guru Poornima'], ['वट सावित्री व्रत', 'Vat Savitri Vrat|Vat Savitri'],
    ['अक्षय तृतीया', 'Akshaya Tritiya|Akshay Tritiya'], ['परशुराम जयंती', 'Parashurama Jayanti|Parshuram Jayanti'],
    ['नरसिंह जयंती', 'Narasimha Jayanti|Nrisimha Jayanti'], ['बुद्ध पूर्णिमा', 'Buddha Purnima'],
    ['गंगा दशहरा', 'Ganga Dussehra|Ganga Dashahara'], ['रथ यात्रा', 'Ratha Yatra|Rath Yatra'],
    ['नाग पंचमी', 'Nag Panchami|Naga Panchami'], ['हरियाली तीज', 'Hariyali Teej'], ['हरतालिका तीज', 'Hartalika Teej'],
    ['अनंत चतुर्दशी', 'Anant Chaturdashi|Ananta Chaturdashi'], ['करवा चौथ', 'Karwa Chauth|Karva Chauth'],
    ['नवरात्रि', 'Navratri|Navaratri'], ['चैत्र नवरात्रि', 'Chaitra Navratri'], ['शारदीय नवरात्रि', 'Sharad Navratri|Shardiya Navratri'],
    ['दुर्गा पूजा', 'Durga Puja'], ['दुर्गाष्टमी', 'Durga Ashtami|Durga Ashtami Vrat'],
    ['महानवमी', 'Maha Navami'], ['विजयादशमी', 'Vijayadashami|Vijaya Dashami'], ['दशहरा', 'Dussehra|Dasara'],
    ['गुड़ी पड़वा', 'Gudi Padwa'], ['उगादि', 'Ugadi|Yugadi'], ['ओणम', 'Onam'], ['पोंगल', 'Pongal'],
    ['लोहड़ी', 'Lohri'], ['महालय', 'Mahalaya'], ['सर्वपितृ अमावस्या', 'Sarva Pitru Amavasya|Sarvapitri Amavasya'],
    ['श्राद्ध', 'Shraddha'], ['पितृ पक्ष', 'Pitru Paksha|Pitri Paksha'],
    ['शरद पूर्णिमा', 'Sharad Purnima'], ['कार्तिक पूर्णिमा', 'Kartik Purnima|Kartika Purnima'],
    ['देव दीपावली', 'Dev Diwali|Dev Deepavali'], ['गुरु नानक जयंती', 'Guru Nanak Jayanti|Guru Nanak Gurpurab'],
    ['प्रदोष व्रत', 'Pradosh Vrat|Pradosha Vrat|Pradosham'], ['प्रदोष', 'Pradosh|Pradosha'],
    ['संक्रांति', 'Sankranti|Sankranthi'], ['एकादशी व्रत', 'Ekadashi Vrat'],
    ['उत्पन्ना', 'Utpanna'], ['मोक्षदा', 'Mokshada'], ['सफला', 'Saphala|Safala'],
    ['पुत्रदा', 'Putrada'], ['षट्तिला', 'Shattila|Shat Tila'], ['जया', 'Jaya'], ['विजया', 'Vijaya'],
    ['आमलकी', 'Amalaki|Amlaki'], ['पापमोचिनी', 'Papamochani'], ['कामदा', 'Kamada'],
    ['वरूथिनी', 'Varuthini|Varuthani'], ['मोहिनी', 'Mohini'], ['अपरा', 'Apara'],
    ['निर्जला', 'Nirjala'], ['योगिनी', 'Yogini'], ['देवशयनी', 'Devshayani|Devshayni|Shayani|Ashadhi|Dev Shayan'],
    ['कामिका', 'Kamika'], ['पवित्रोपना', 'Pavitropana'], ['अजा', 'Aja'], ['पार्श्व', 'Parshva|Parsva|Parivartini'],
    ['इंदिरा', 'Indira'], ['पापांकुशा', 'Papankusha'], ['रमा', 'Rama'], ['देवोत्थान', 'Devutthana|Devutthani|Prabodhini|Dev Uthani'],
    ['पद्मिनी', 'Padmini'], ['परमा', 'Parama'], ['महाद्वादशी', 'Mahadwadashi|Mahadvadashi'],
  ],
} satisfies Record<string, string[][]>;

type Term = keyof typeof glossary;
const keyFor = (value: string) => value.trim().toLowerCase().normalize('NFD')
  .replace(/(?<=[a-z])\p{M}+/gu, '')
  .replace(/[\s._–-]+/g, '');

function lookup(term: Term) {
  return new Map(glossary[term].flatMap(([hindi, aliases]) =>
    [hindi, ...aliases.split('|')].map(alias => [keyFor(alias), hindi] as const)));
}

const names = {
  tithi: lookup('tithi'), paksha: lookup('paksha'), nakshatra: lookup('nakshatra'),
  yoga: lookup('yoga'), karana: lookup('karana'), vara: lookup('vara'), rashi: lookup('rashi'),
  month: lookup('month'), period: lookup('period'), samvatsara: lookup('samvatsara'), festival: lookup('festival'),
};

export function panchangName(language: Language, term: Term, value: string): string {
  if (language !== 'hi') return value;
  const key = keyFor(value);
  const direct = names[term].get(key);
  if (direct) return direct;
  if (term === 'festival') {
    const tithi = names.tithi.get(key);
    if (tithi) return tithi;
    const ekadashi = key.match(/^(?:ekadashi|ekadasi)(.+)$|^(.+?)(?:ekadashi|ekadasi)$/);
    const observance = ekadashi && names.festival.get(ekadashi[1] || ekadashi[2]);
    if (observance) return observance + ' एकादशी';
  }
  if (term === 'tithi') {
    const compound = key.match(/^(shukla|sukla|krishna)(?:paksha)?(.+)$/);
    const tithi = compound && names.tithi.get(compound[2]);
    const paksha = compound && names.paksha.get(compound[1]);
    if (tithi && paksha) return paksha + ' की ' + tithi;
  }
  return value;
}
