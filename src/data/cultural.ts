export interface BabyNameEntry {
  name: string;
  tamil: string;
  gender: 'boy' | 'girl';
  syllablePrefix: string;
  meaningEn: string;
  meaningTa: string;
}

export const BABY_NAMES: BabyNameEntry[] = [
  { name: 'Aarav', tamil: 'ஆரவ்', gender: 'boy', syllablePrefix: 'A', meaningEn: 'Peaceful melody', meaningTa: 'அமைதியான இசை' },
  { name: 'Ananya', tamil: 'அனன்யா', gender: 'girl', syllablePrefix: 'A', meaningEn: 'Unique and incomparable', meaningTa: 'ஒப்பற்றவள்' },
  { name: 'Iniyan', tamil: 'இனியன்', gender: 'boy', syllablePrefix: 'I', meaningEn: 'Sweet-natured', meaningTa: 'இனிமையானவன்' },
  { name: 'Ilakkiya', tamil: 'இலக்கியா', gender: 'girl', syllablePrefix: 'I', meaningEn: 'Classical literature', meaningTa: 'இலக்கியச் சிறப்புடையவள்' },
  { name: 'Uthayan', tamil: 'உதயன்', gender: 'boy', syllablePrefix: 'U', meaningEn: 'Rising sun', meaningTa: 'உதிக்கும் சூரியன்' },
  { name: 'Ezhil', tamil: 'எழில்', gender: 'girl', syllablePrefix: 'E', meaningEn: 'Graceful beauty', meaningTa: 'அழகு மற்றும் நளினம்' },
  { name: 'Karthik', tamil: 'கார்த்திக்', gender: 'boy', syllablePrefix: 'Ka', meaningEn: 'Lord Murugan', meaningTa: 'முருகப் பெருமான்' },
  { name: 'Kavya', tamil: 'காவ்யா', gender: 'girl', syllablePrefix: 'Ka', meaningEn: 'Poetry in motion', meaningTa: 'காவியம் போன்றவள்' },
  { name: 'Keerthivasan', tamil: 'கீர்த்திவாசன்', gender: 'boy', syllablePrefix: 'Ke', meaningEn: 'Abode of fame', meaningTa: 'புகழ்மிக்கவன்' },
  { name: 'Kirthika', tamil: 'கீர்த்திகா', gender: 'girl', syllablePrefix: 'Ki', meaningEn: 'Star Krittika', meaningTa: 'கார்த்திகை நட்சத்திரம்' },
  { name: 'Kumaran', tamil: 'குமரன்', gender: 'boy', syllablePrefix: 'Ku', meaningEn: 'Youthful Lord Muruga', meaningTa: 'இளமை பொருந்திய முருகன்' },
  { name: 'Gowri', tamil: 'கௌரி', gender: 'girl', syllablePrefix: 'Go', meaningEn: 'Radiant Goddess Parvati', meaningTa: 'ஒளிமயமான பார்வதி' },
  { name: 'Surya', tamil: 'சூர்யா', gender: 'boy', syllablePrefix: 'Su', meaningEn: 'The Sun', meaningTa: 'சூரியன்' },
  { name: 'Sahana', tamil: 'சஹானா', gender: 'girl', syllablePrefix: 'Sa', meaningEn: 'Classical raga of patience', meaningTa: 'பொறுமை மற்றும் சஹானா ராகம்' },
  { name: 'Siddharth', tamil: 'சித்தார்த்', gender: 'boy', syllablePrefix: 'Si', meaningEn: 'One who attains purpose', meaningTa: 'லட்சியம் அடைபவன்' },
  { name: 'Senthil', tamil: 'செந்தில்', gender: 'boy', syllablePrefix: 'Se', meaningEn: 'Tiruchendur Murugan', meaningTa: 'திருச்செந்தூர் முருகன்' },
  { name: 'Selvi', tamil: 'செல்வி', gender: 'girl', syllablePrefix: 'Se', meaningEn: 'Prosperous daughter', meaningTa: 'செல்வம் நிறைந்தவள்' },
  { name: 'Dharani', tamil: 'தரணி', gender: 'girl', syllablePrefix: 'Da', meaningEn: 'The Earth', meaningTa: 'பூமித்தாய்' },
  { name: 'Dhruv', tamil: 'துருவ்', gender: 'boy', syllablePrefix: 'Du', meaningEn: 'Steadfast Pole Star', meaningTa: 'நிலையான துருவ நட்சத்திரம்' },
  { name: 'Nandhini', tamil: 'நந்தினி', gender: 'girl', syllablePrefix: 'Na', meaningEn: 'Bringer of joy', meaningTa: 'மகிழ்ச்சி அளிப்பவள்' },
  { name: 'Nikhil', tamil: 'நிகில்', gender: 'boy', syllablePrefix: 'Ni', meaningEn: 'Complete and whole', meaningTa: 'முழுமையானவன்' },
  { name: 'Nithya', tamil: 'நித்யா', gender: 'girl', syllablePrefix: 'Ni', meaningEn: 'Eternal grace', meaningTa: 'நித்தியமானவள்' },
  { name: 'Pranav', tamil: 'பிரணவ்', gender: 'boy', syllablePrefix: 'Pa', meaningEn: 'Sacred syllable Om', meaningTa: 'ஓம்கார வடிவம்' },
  { name: 'Pavithra', tamil: 'பவித்ரா', gender: 'girl', syllablePrefix: 'Pa', meaningEn: 'Pure and sacred', meaningTa: 'புனிதமானவள்' },
  { name: 'Bhuvan', tamil: 'புவன்', gender: 'boy', syllablePrefix: 'Bhu', meaningEn: 'World / universe', meaningTa: 'உலகம்' },
  { name: 'Madhavan', tamil: 'மாதவன்', gender: 'boy', syllablePrefix: 'Ma', meaningEn: 'Lord Vishnu', meaningTa: 'திருமால்' },
  { name: 'Meenakshi', tamil: 'மீனாட்சி', gender: 'girl', syllablePrefix: 'Mi', meaningEn: 'Goddess of Madurai', meaningTa: 'மதுரை அரசி' },
  { name: 'Muthuvel', tamil: 'முத்துவேல்', gender: 'boy', syllablePrefix: 'Mu', meaningEn: 'Pearl-adorned spear', meaningTa: 'முத்து வேல் கொண்டவன்' },
  { name: 'Yashwin', tamil: 'யஷ்வின்', gender: 'boy', syllablePrefix: 'Ya', meaningEn: 'Victorious and famed', meaningTa: 'வெற்றி பெறுபவன்' },
  { name: 'Yazhini', tamil: 'யாழினி', gender: 'girl', syllablePrefix: 'Ya', meaningEn: 'Melodious as Tamil yazh', meaningTa: 'யாழ் இசை போன்றவள்' },
  { name: 'Raghav', tamil: 'ராகவ்', gender: 'boy', syllablePrefix: 'Ra', meaningEn: 'Descendant of Raghu', meaningTa: 'ரகு வம்சத்தினர்' },
  { name: 'Rithika', tamil: 'ரித்திகா', gender: 'girl', syllablePrefix: 'Ri', meaningEn: 'Rhythmic stream', meaningTa: 'ஒழுங்கு மற்றும் உண்மை' },
  { name: 'Lakshman', tamil: 'லட்சுமணன்', gender: 'boy', syllablePrefix: 'La', meaningEn: 'Auspicious marks', meaningTa: 'சுப லட்சணம் கொண்டவன்' },
  { name: 'Lavanya', tamil: 'லாவண்யா', gender: 'girl', syllablePrefix: 'La', meaningEn: 'Grace and charm', meaningTa: 'எழில் மிக்கவள்' },
  { name: 'Varun', tamil: 'வருண்', gender: 'boy', syllablePrefix: 'Va', meaningEn: 'Lord of waters', meaningTa: 'வருண பகவான்' },
  { name: 'Vaishnavi', tamil: 'வைஷ்ணவி', gender: 'girl', syllablePrefix: 'Va', meaningEn: 'Devotee of Vishnu', meaningTa: 'திருமால் அருள் கொண்டவள்' },
  { name: 'Vikram', tamil: 'விக்ரம்', gender: 'boy', syllablePrefix: 'Vi', meaningEn: 'Valour and wisdom', meaningTa: 'வீரம் மிக்கவன்' },
  { name: 'Vidhya', tamil: 'வித்யா', gender: 'girl', syllablePrefix: 'Vi', meaningEn: 'Sacred knowledge', meaningTa: 'அறிவு மற்றும் கல்வி' },
  { name: 'Vetrivel', tamil: 'வெற்றிவேல்', gender: 'boy', syllablePrefix: 'Ve', meaningEn: 'Victorious lance', meaningTa: 'வெற்றி தரும் வேல்' },
  { name: 'Jeevika', tamil: 'ஜீவிகா', gender: 'girl', syllablePrefix: 'Ji', meaningEn: 'Source of life', meaningTa: 'வாழ்வின் ஆதாரம்' },
  { name: 'Harish', tamil: 'ஹரிஷ்', gender: 'boy', syllablePrefix: 'Ha', meaningEn: 'Lord Shiva and Vishnu', meaningTa: 'சிவ விஷ்ணு அருள்' },
  { name: 'Hemalatha', tamil: 'ஹேமலதா', gender: 'girl', syllablePrefix: 'He', meaningEn: 'Golden vine', meaningTa: 'பொன் கொடி போன்றவள்' },
  { name: 'Charan', tamil: 'சரண்', gender: 'boy', syllablePrefix: 'Cha', meaningEn: 'Refuge at sacred feet', meaningTa: 'திருவடி சரணடைதல்' },
  { name: 'Chitra', tamil: 'சித்ரா', gender: 'girl', syllablePrefix: 'Chi', meaningEn: 'Radiant painting / star', meaningTa: 'சித்திரை நட்சத்திரம்' },
  { name: 'Tarun', tamil: 'தருண்', gender: 'boy', syllablePrefix: 'Ta', meaningEn: 'Youthful vigour', meaningTa: 'இளமையானவன்' },
  { name: 'Tharika', tamil: 'தாரிகா', gender: 'girl', syllablePrefix: 'Ta', meaningEn: 'Shining star', meaningTa: 'ஒளிரும் நட்சத்திரம்' },
  { name: 'Deepak', tamil: 'தீபக்', gender: 'boy', syllablePrefix: 'De', meaningEn: 'Auspicious lamp', meaningTa: 'மங்கள விளக்கு' },
  { name: 'Devika', tamil: 'தேவிகா', gender: 'girl', syllablePrefix: 'De', meaningEn: 'Divine grace', meaningTa: 'தெய்வீகமானவள்' },
  { name: 'Bala', tamil: 'பாலா', gender: 'boy', syllablePrefix: 'Bha', meaningEn: 'Strength and grace', meaningTa: 'வலிமை மிக்கவன்' },
  { name: 'Neha', tamil: 'நேஹா', gender: 'girl', syllablePrefix: 'Ne', meaningEn: 'Affectionate rain', meaningTa: 'அன்பு மற்றும் அருள்' },
  { name: 'Pradeep', tamil: 'பிரதீப்', gender: 'boy', syllablePrefix: 'Pe', meaningEn: 'Bright guiding light', meaningTa: 'வழிகாட்டும் ஒளி' },
  { name: 'Poornima', tamil: 'பூர்ணிமா', gender: 'girl', syllablePrefix: 'Pu', meaningEn: 'Full moon', meaningTa: 'பௌர்ணமி நிலவு' },
  { name: 'Rohit', tamil: 'ரோகித்', gender: 'boy', syllablePrefix: 'Ro', meaningEn: 'Crimson sunrise', meaningTa: 'அதிகாலைச் செவ்வொளி' },
  { name: 'Rohini', tamil: 'ரோகிணி', gender: 'girl', syllablePrefix: 'Ro', meaningEn: 'Red star of Aldebaran', meaningTa: 'ரோகிணி நட்சத்திரம்' },
];

export const MANAIYADI_TABLE: Record<number, { auspicious: boolean; en: string; ta: string }> = {
  6: { auspicious: true, en: 'Dhana Labham — steady wealth & growth.', ta: 'தன லாபம் — செல்வ வளர்ச்சி.' },
  8: { auspicious: true, en: 'Aishwaryam — family well-being & dignity.', ta: 'ஐஸ்வர்யம் — குடும்பச் செழிப்பு.' },
  9: { auspicious: false, en: 'Loss of harmony — avoid this exact measure.', ta: 'மனக்கசப்பு — இந்த அளவைத் தவிர்க்கவும்.' },
  10: { auspicious: true, en: 'Abundance of grain, peace & hospitality.', ta: 'தான்ய விருத்தி — அமைதி மற்றும் வளம்.' },
  11: { auspicious: true, en: 'Auspicious household prosperity.', ta: 'சுப பலன் — இல்லத்தில் மகிழ்ச்சி.' },
  12: { auspicious: false, en: 'Frequent expenses — adjust by +4 feet.', ta: 'வீண் செலவு — அளவை மாற்றவும்.' },
  15: { auspicious: false, en: 'Unsettled energy — adjust to 16 or 17 ft.', ta: 'அமைதியின்மை — 16 அல்லது 17 அடியாக மாற்றவும்.' },
  16: { auspicious: true, en: 'Santhana & Vidya — strong for children & study.', ta: 'கல்வி மற்றும் சந்ததி வளர்ச்சி.' },
  17: { auspicious: true, en: 'Rajayogam — leadership & honour.', ta: 'ராஜயோகம் — கௌரவம் மற்றும் உயர்வு.' },
  19: { auspicious: false, en: 'Unfavourable for peaceful rest.', ta: 'சிரமம் தரலாம் — 20 அடியாக மாற்றவும்.' },
  20: { auspicious: true, en: 'Sarva Mangalam — harmony & comfort.', ta: 'சர்வ மங்களம் — நிம்மதியான வாழ்வு.' },
  21: { auspicious: true, en: 'Favourable for steady income & learning.', ta: 'நல்ல வருமானம் மற்றும் மேன்மை.' },
  24: { auspicious: false, en: 'Avoid exact 24 ft; prefer 25 or 26 ft.', ta: 'தவிர்க்க வேண்டிய அளவு; 25 அல்லது 26 அடி சிறந்தது.' },
  25: { auspicious: false, en: 'Mixed stability — check with Vastu expert.', ta: 'மத்திம பலன் — வாஸ்து ஆலோசனை நன்று.' },
  26: { auspicious: true, en: 'Suputhra & prosperity for generations.', ta: 'நல்ல சந்ததி மற்றும் வளம்.' },
  27: { auspicious: true, en: 'Great wealth & lasting reputation.', ta: 'பெரும் செல்வம் மற்றும் புகழ்.' },
  28: { auspicious: true, en: 'Harmony, health & strong foundation.', ta: 'ஆரோக்கியம் மற்றும் நிலையான வளர்ச்சி.' },
  30: { auspicious: true, en: 'Lakshmi Kataksham — auspicious home.', ta: 'லட்சுமி கடாட்சம் — சுப வீடு.' },
  32: { auspicious: true, en: 'Growth in trade, status & family pride.', ta: 'தொழில் விருத்தி மற்றும் புகழ்.' },
  33: { auspicious: true, en: 'Excellent for multigenerational homes.', ta: 'கூட்டுக் குடும்பத்திற்கு மிகவும் உகந்தது.' },
  35: { auspicious: true, en: 'Favourable wealth & peace.', ta: 'செல்வம் மற்றும் மன அமைதி.' },
  36: { auspicious: true, en: 'Noble dwelling with steady expansion.', ta: 'உயர்ந்த இல்லம் மற்றும் தொடர்ந்து வளர்ச்சி.' },
  37: { auspicious: true, en: 'Auspicious stability & honour.', ta: 'நிலையான சுபிட்சம்.' },
  40: { auspicious: true, en: 'Great dignity & ample abundance.', ta: 'சிறந்த வளமும் கௌரவமும்.' },
  42: { auspicious: true, en: 'Fortunate prosperity for business families.', ta: 'வணிகக் குடும்பங்களுக்கு மிகவும் நன்று.' },
  45: { auspicious: true, en: 'Strong auspicious balance & health.', ta: 'ஆரோக்கியம் மற்றும் சமநிலை.' },
};

export const PALLI_PALAN: Array<{
  partEn: string;
  partTa: string;
  maleEn: string;
  maleTa: string;
  femaleEn: string;
  femaleTa: string;
  tone: 'good' | 'caution';
}> = [
  { partEn: 'Top of Head', partTa: 'உச்சந்தலை', maleEn: 'Avoid disputes; practice calm speech.', maleTa: 'வாக்குவாதங்களைத் தவிர்த்து அமைதியாக இருக்கவும்.', femaleEn: 'Mental alertness; offer quiet prayer.', femaleTa: 'மன அமைதியுடன் வழிபாடு செய்யவும்.', tone: 'caution' },
  { partEn: 'Forehead', partTa: 'நெற்றி', maleEn: 'Separation from worry; honoured news.', maleTa: 'நல்ல செய்தி மற்றும் மரியாதை கிடைக்கும்.', femaleEn: 'Wealth & auspicious blessings.', femaleTa: 'செல்வம் மற்றும் மங்கள பலன்கள்.', tone: 'good' },
  { partEn: 'Right Shoulder', partTa: 'வலது தோள்', maleEn: 'Victory in undertakings & health.', maleTa: 'முயற்சிகளில் வெற்றி மற்றும் ஆரோக்கியம்.', femaleEn: 'Gains in gold or cherished gifts.', femaleTa: 'ஆபரணச் சேர்க்கை அல்லது பரிசுகள்.', tone: 'good' },
  { partEn: 'Left Shoulder', partTa: 'இடது தோள்', maleEn: 'Joy, harmony & good companionship.', maleTa: 'மகிழ்ச்சியும் நல்ல நட்பும்.', femaleEn: 'Sudden travel or family happiness.', femaleTa: 'குடும்ப மகிழ்ச்சி மற்றும் சுப பயணம்.', tone: 'good' },
  { partEn: 'Right Hand / Palm', partTa: 'வலது கை / உள்ளங்கை', maleEn: 'Financial benefit & productive work.', maleTa: 'பொருளாதார லாபம் மற்றும் நல்ல வேலை.', femaleEn: 'Prosperous spending on auspicious items.', femaleTa: 'சுப காரிய செலவுகளும் வளமும்.', tone: 'good' },
  { partEn: 'Left Hand / Palm', partTa: 'இடது கை / உள்ளங்கை', maleEn: 'Minor delay; stay patient with money.', maleTa: 'சிறு தாமதம்; பண விஷயத்தில் பொறுமை.', femaleEn: 'Unexpected positive tidings.', femaleTa: 'எதிர்பாராத நல்ல செய்தி.', tone: 'caution' },
  { partEn: 'Back / Spine', partTa: 'முதுகு', maleEn: 'New opportunity through steady effort.', maleTa: 'தொடர் முயற்சியால் புதிய வாய்ப்பு.', femaleEn: 'Comfort and household peace.', femaleTa: 'வீட்டில் நிம்மதி மற்றும் சுகம்.', tone: 'good' },
  { partEn: 'Right Foot', partTa: 'வலது கால்', maleEn: 'Travel for worthwhile work.', maleTa: 'நற்பயனுள்ள பயணம்.', femaleEn: 'Careful step advised; defer rushed trips.', femaleTa: 'அவசரப் பயணங்களைத் தவிர்க்கவும்.', tone: 'caution' },
  { partEn: 'Left Foot', partTa: 'இடது கால்', maleEn: 'Modest expenses or fatigue.', maleTa: 'சிறு செலவு அல்லது சோர்வு.', femaleEn: 'Unexpected gains & contentment.', femaleTa: 'எதிர்பாராத நன்மை மற்றும் மனநிறைவு.', tone: 'good' },
];

export const KANAVU_PALAN: Array<{
  keywordEn: string;
  keywordTa: string;
  meaningEn: string;
  meaningTa: string;
  tone: 'good' | 'caution';
}> = [
  { keywordEn: 'Temple / Gopuram', keywordTa: 'கோயில் / கோபுரம்', meaningEn: 'Divine protection, relief from anxiety, and auspicious beginnings.', meaningTa: 'இறையருள், மன அமைதி மற்றும் சுபத் தொடக்கம்.', tone: 'good' },
  { keywordEn: 'Flowing Clear Water', keywordTa: 'தெளிந்த ஓடும் நீர்', meaningEn: 'Steady wealth flow, emotional clarity, and resolving pending matters.', meaningTa: 'தடையற்ற வருமானம் மற்றும் மனத் தெளிவு.', tone: 'good' },
  { keywordEn: 'Elephant', keywordTa: 'யானை', meaningEn: 'Elevation in status, dignity, and blessings from elders.', meaningTa: 'உயர் பதவி, கௌரவம் மற்றும் பெரியோரின் ஆசி.', tone: 'good' },
  { keywordEn: 'Lit Oil Lamp (Vilakku)', keywordTa: 'எரியும் தீபம்', meaningEn: 'Positive family news, clarity in decisions, and prosperity.', meaningTa: 'குடும்பத்தில் நற்செய்தி மற்றும் வளம்.', tone: 'good' },
  { keywordEn: 'Serpent (Naga)', keywordTa: 'பாம்பு / நாகம்', meaningEn: 'Reminds you to honour ancestral prayers and check Rahu–Ketu remedies.', meaningTa: 'குலதெய்வம் அல்லது நாக வழிபாட்டை நினைவூட்டுகிறது.', tone: 'caution' },
  { keywordEn: 'Lotus Flower', keywordTa: 'தாமரை மலர்', meaningEn: 'Academic progress, financial harmony, and graceful recognition.', meaningTa: 'கல்வி முன்னேற்றம் மற்றும் லட்சுமி கடாட்சம்.', tone: 'good' },
  { keywordEn: 'Heavy Rain', keywordTa: 'கன மழை', meaningEn: 'Abundance, release of stress, and nourishing change ahead.', meaningTa: 'செழிப்பு மற்றும் கவலைகள் நீங்கும் காலம்.', tone: 'good' },
  { keywordEn: 'Climbing a Hill', keywordTa: 'மலை ஏறுதல்', meaningEn: 'Steady perseverance leading to career advancement.', meaningTa: 'முயற்சியின் மூலம் பணியில் உயர்வு.', tone: 'good' },
  { keywordEn: 'Gold Ornaments', keywordTa: 'தங்க நகைகள்', meaningEn: 'Financial caution advised; safeguard valuables carefully.', meaningTa: 'பொருட்களைப் பாதுகாக்கவும்; செலவில் கவனம்.', tone: 'caution' },
  { keywordEn: 'Full Moon', keywordTa: 'பௌர்ணமி நிலவு', meaningEn: 'Peaceful relationships, creativity, and maternal blessings.', meaningTa: 'மன நிம்மதி, படைப்பாற்றல் மற்றும் தாயாரின் ஆசி.', tone: 'good' },
  { keywordEn: 'Cow & Calf', keywordTa: 'பசுவும் கன்றும்', meaningEn: 'Growth of household happiness, harmony, and steady resources.', meaningTa: 'இல்லத்தில் மகிழ்ச்சி மற்றும் செல்வ விருத்தி.', tone: 'good' },
  { keywordEn: 'Broken Glass', keywordTa: 'உடைந்த கண்ணாடி', meaningEn: 'Avoid hurried arguments; take a reflective pause before decisions.', meaningTa: 'அவசர முடிவையும் விவாதத்தையும் தவிர்க்கவும்.', tone: 'caution' },
];

export interface NavagrahaTemple {
  id: string;
  planetEn: string;
  planetTa: string;
  nameEn: string;
  nameTa: string;
  townEn: string;
  townTa: string;
  timings: string;
  remedyEn: string;
  remedyTa: string;
  sloka: string;
  mapsQuery: string;
}

export const NAVAGRAHA_TEMPLES: NavagrahaTemple[] = [
  {
    id: 'suriyanar',
    planetEn: 'Sun (Surya)',
    planetTa: 'சூரியன்',
    nameEn: 'Suriyanar Koil',
    nameTa: 'சூரியனார் கோவில்',
    townEn: 'Near Aduthurai, Thanjavur',
    townTa: 'ஆடுதுறை அருகில், தஞ்சாவூர்',
    timings: '06:00 AM – 12:30 PM · 04:00 PM – 08:00 PM',
    remedyEn: 'Supports vitality, career authority, and Pitru grace.',
    remedyTa: 'ஆரோக்கியம், அரசு/பணி உயர்வு மற்றும் பித்ரு அருளுக்கு.',
    sloka: 'Om Hraam Hreem Hraum Sah Suryaya Namah',
    mapsQuery: 'Suriyanar Koil Tamil Nadu',
  },
  {
    id: 'thingalur',
    planetEn: 'Moon (Chandra)',
    planetTa: 'சந்திரன்',
    nameEn: 'Kailasanathar Temple, Thingalur',
    nameTa: 'கைலாசநாதர் கோவில், திங்களூர்',
    townEn: 'Thingalur, Thanjavur',
    townTa: 'திங்களூர், தஞ்சாவூர்',
    timings: '06:00 AM – 01:00 PM · 04:00 PM – 08:30 PM',
    remedyEn: 'Calms emotional turbulence, sleep issues, and maternal stress.',
    remedyTa: 'மன அமைதி, தூக்கமின்மை நீங்க மற்றும் தாயார் நலத்திற்கு.',
    sloka: 'Om Shraam Shreem Shraum Sah Chandraya Namah',
    mapsQuery: 'Thingalur Chandran Temple Tamil Nadu',
  },
  {
    id: 'vaitheeswaran',
    planetEn: 'Mars (Chevvai)',
    planetTa: 'செவ்வாய்',
    nameEn: 'Vaitheeswaran Koil',
    nameTa: 'வைத்தீஸ்வரன் கோவில்',
    townEn: 'Mayiladuthurai District',
    townTa: 'மயிலாடுதுறை மாவட்டம்',
    timings: '06:00 AM – 01:00 PM · 04:00 PM – 09:00 PM',
    remedyEn: 'Primary Chevvai Dosham pariharam, health recovery & property clarity.',
    remedyTa: 'செவ்வாய் தோஷ நிவர்த்தி, நோய் தீர மற்றும் சொத்து வளத்திற்கு.',
    sloka: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah',
    mapsQuery: 'Vaitheeswaran Koil Tamil Nadu',
  },
  {
    id: 'thiruvenkadu',
    planetEn: 'Mercury (Budha)',
    planetTa: 'புதன்',
    nameEn: 'Swetharanyeswarar Temple',
    nameTa: 'சுவேதாரண்யேஸ்வரர் கோவில், திருவெண்காடு',
    townEn: 'Thiruvenkadu, Sirkazhi',
    townTa: 'திருவெண்காடு, சீர்காழி',
    timings: '06:00 AM – 12:30 PM · 04:00 PM – 08:30 PM',
    remedyEn: 'Enhances intellect, higher education, communication & trade.',
    remedyTa: 'கல்வி, நுண்ணறிவு, பேச்சுத் திறன் மற்றும் வியாபார வளர்ச்சிக்கு.',
    sloka: 'Om Braam Breem Braum Sah Budhaya Namah',
    mapsQuery: 'Thiruvenkadu Budhan Temple Tamil Nadu',
  },
  {
    id: 'alangudi',
    planetEn: 'Jupiter (Guru)',
    planetTa: 'குரு',
    nameEn: 'Apatsahayeswarar Temple, Alangudi',
    nameTa: 'ஆபத்சகாயேஸ்வரர் கோவில், ஆலங்குடி',
    townEn: 'Alangudi, Tiruvarur',
    townTa: 'ஆலங்குடி, திருவாரூர்',
    timings: '06:00 AM – 01:00 PM · 04:00 PM – 08:30 PM',
    remedyEn: 'Guru Peyarchi relief, marriage timing, wisdom & progeny blessings.',
    remedyTa: 'குருப் பெயர்ச்சி பரிகாரம், திருமண யோகம் மற்றும் ஞானத்திற்கு.',
    sloka: 'Om Graam Greem Graum Sah Gurave Namah',
    mapsQuery: 'Alangudi Guru Temple Tamil Nadu',
  },
  {
    id: 'kanjanur',
    planetEn: 'Venus (Sukra)',
    planetTa: 'சுக்கிரன்',
    nameEn: 'Agniswarar Temple, Kanjanur',
    nameTa: 'அக்னீஸ்வரர் கோவில், கஞ்சனூர்',
    townEn: 'Kanjanur, Kumbakonam',
    townTa: 'கஞ்சனூர், கும்பகோணம்',
    timings: '06:00 AM – 12:30 PM · 04:00 PM – 08:00 PM',
    remedyEn: 'Supports marital harmony, creative arts, vehicles & financial comfort.',
    remedyTa: 'திருமண ஒற்றுமை, கலை வளர்ச்சி மற்றும் சுகபோக வாழ்வுக்கு.',
    sloka: 'Om Draam Dreem Draum Sah Shukraya Namah',
    mapsQuery: 'Kanjanur Sukran Temple Tamil Nadu',
  },
  {
    id: 'thirunallar',
    planetEn: 'Saturn (Sani)',
    planetTa: 'சனி',
    nameEn: 'Darbaranyeswarar Temple, Thirunallar',
    nameTa: 'தர்பாரண்யேஸ்வரர் கோவில், திருநள்ளாறு',
    townEn: 'Thirunallar, Karaikal',
    townTa: 'திருநள்ளாறு, காரைக்கால்',
    timings: '05:30 AM – 01:00 PM · 04:00 PM – 09:00 PM',
    remedyEn: 'Essential temple for Ezharai Sani, Ashtama Sani & Sani Peyarchi peace.',
    remedyTa: 'ஏழரை சனி, அஷ்டம சனி மற்றும் சனிப் பெயர்ச்சி சாந்தி தலம்.',
    sloka: 'Om Praam Preem Praum Sah Shanaischaraya Namah',
    mapsQuery: 'Thirunallar Saneeswaran Temple',
  },
  {
    id: 'thirunageswaram',
    planetEn: 'Rahu',
    planetTa: 'ராகு',
    nameEn: 'Naganathaswamy Temple',
    nameTa: 'நாகநாதசுவாமி கோவில், திருநாகேஸ்வரம்',
    townEn: 'Thirunageswaram, Kumbakonam',
    townTa: 'திருநாகேஸ்வரம், கும்பகோணம்',
    timings: '06:00 AM – 12:45 PM · 04:00 PM – 08:30 PM',
    remedyEn: 'Rahu–Ketu / Nagadosham & Kala Sarpa remedy; milk abhishekam in Rahu Kalam.',
    remedyTa: 'ராகு தோஷம், நாகதோஷம் மற்றும் கால சர்ப்ப தோஷ நிவர்த்தி.',
    sloka: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah',
    mapsQuery: 'Thirunageswaram Rahu Temple Tamil Nadu',
  },
  {
    id: 'keezhaperumpallam',
    planetEn: 'Ketu',
    planetTa: 'கேது',
    nameEn: 'Naganathaswamy Temple',
    nameTa: 'நாகநாதசுவாமி கோவில், கீழப்பெரும்பள்ளம்',
    townEn: 'Keezhaperumpallam, Poompuhar',
    townTa: 'கீழப்பெரும்பள்ளம், பூம்புகார்',
    timings: '06:00 AM – 12:30 PM · 04:00 PM – 08:00 PM',
    remedyEn: 'Ketu Dosham remedy, spiritual intuition & release from delays.',
    remedyTa: 'கேது தோஷ நிவர்த்தி, ஞானம் மற்றும் தடை நீங்க.',
    sloka: 'Om Sraam Sreem Sraum Sah Ketave Namah',
    mapsQuery: 'Keezhaperumpallam Ketu Temple Tamil Nadu',
  },
];

export interface AcademyModule {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  chapterNo: string;
  titleEn: string;
  titleTa: string;
  durationEn: string;
  durationTa: string;
  summaryEn: string;
  summaryTa: string;
  keyPointsEn: string[];
  keyPointsTa: string[];
  videoUrl: string;
  videoLabelEn: string;
  quiz: {
    questionEn: string;
    questionTa: string;
    optionsEn: string[];
    optionsTa: string[];
    correctIndex: number;
    explanationEn: string;
    explanationTa: string;
  };
}

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'mod-1',
    level: 'beginner',
    chapterNo: '01',
    titleEn: 'Understanding the South Indian 4×4 Rasi Grid',
    titleTa: 'தென்னிந்திய ராசிக் கட்டம் அடிப்படைகள்',
    durationEn: '18 min study',
    durationTa: '18 நிமிடம்',
    summaryEn: 'Learn how the 12 zodiac signs stay fixed clockwise starting with Mesham at top-second cell, while Lagna moves by birth time.',
    summaryTa: 'மேஷம் முதல் மீனம் வரை 12 ராசிகளின் நிலையான அமைப்பையும், பிறந்த நேரத்திற்கேற்ப லக்னம் மாறும் விதத்தையும் கற்கவும்.',
    keyPointsEn: [
      'Signs (Rasis) are fixed in position; houses (Bhavas) count clockwise from Lagna.',
      'Each Rasi spans exactly 30° of the 360° sidereal zodiac (Nirayana Chakra).',
      'Navamsa (D-9) divides each 30° sign into 9 parts of 3°20′ each to measure inner strength.',
    ],
    keyPointsTa: [
      'ராசிகளின் இடம் மாறாது; லக்னத்தில் இருந்து கடிகார திசையில் பாவங்கள் எண்ணப்படும்.',
      'ஒவ்வொரு ராசியும் 30 பாகை (30°) அளவுடையது.',
      'நவாம்சம் (D-9) ஒரு ராசியை 9 சமபங்குகளாகப் (3°20′) பிரித்து கிரகங்களின் வலிமையைக் காட்டும்.',
    ],
    videoUrl: 'https://www.youtube.com/results?search_query=South+Indian+Rasi+chart+Tamil+astrology+basics',
    videoLabelEn: 'Watch Guided Chart Walkthrough',
    quiz: {
      questionEn: 'In a South Indian chart, which sign is always placed in the top-left corner cell?',
      questionTa: 'தென்னிந்திய ஜாதகக் கட்டத்தில் மேல்-இடது மூலையில் எப்போதும் இருக்கும் ராசி எது?',
      optionsEn: ['Mesham (Aries)', 'Meenam (Pisces)', 'Kataka (Cancer)', 'Makaram (Capricorn)'],
      optionsTa: ['மேஷம்', 'மீனம்', 'கடகம்', 'மகரம்'],
      correctIndex: 1,
      explanationEn: 'Meenam (Pisces) always occupies the top-left corner, followed clockwise by Mesham (Aries).',
      explanationTa: 'மீனம் எப்போதும் மேல்-இடது மூலையில் இருக்கும்; அதனைத் தொடர்ந்து கடிகார திசையில் மேஷம் வரும்.',
    },
  },
  {
    id: 'mod-2',
    level: 'beginner',
    chapterNo: '02',
    titleEn: '27 Nakshatras, Padas & Janma Rasi',
    titleTa: '27 நட்சத்திரங்கள், பாதங்கள் மற்றும் ஜென்ம ராசி',
    durationEn: '22 min study',
    durationTa: '22 நிமிடம்',
    summaryEn: 'Connect lunar longitude to the 27 Nakshatras (13°20′ each), their 108 Padas, ruling Vimsottari planets, and naming syllables.',
    summaryTa: 'சந்திரனின் பாகையைக் கொண்டு 27 நட்சத்திரங்கள், 108 பாதங்கள் மற்றும் திசை அதிபதிகளை அறிவது எப்படி.',
    keyPointsEn: [
      'Each Nakshatra spans 13°20′ and splits into 4 Padas of 3°20′.',
      'Nine Padas (2¼ Nakshatras) make one complete 30° Rasi.',
      'Your Janma Nakshatra determines the opening Mahadasa lord at birth.',
    ],
    keyPointsTa: [
      'ஒவ்வொரு நட்சத்திரமும் 13°20′ அளவுடன் 4 பாதங்களைக் கொண்டது.',
      '9 பாதங்கள் சேர்ந்து ஒரு முழு ராசியை (30°) உருவாக்கும்.',
      'ஜென்ம நட்சத்திரமே பிறப்பு மகாதிசை அதிபதியைத் தீர்மானிக்கும்.',
    ],
    videoUrl: 'https://www.youtube.com/results?search_query=27+nakshatras+tamil+astrology+lesson',
    videoLabelEn: 'Watch Nakshatra Overview',
    quiz: {
      questionEn: 'How many Nakshatra Padas fit inside a single 30° Rasi?',
      questionTa: 'ஒரு ராசிக்குள் (30°) எத்தனை நட்சத்திரப் பாதங்கள் அமையும்?',
      optionsEn: ['4 Padas', '6 Padas', '9 Padas', '12 Padas'],
      optionsTa: ['4 பாதங்கள்', '6 பாதங்கள்', '9 பாதங்கள்', '12 பாதங்கள்'],
      correctIndex: 2,
      explanationEn: '30° divided by 3°20′ per Pada equals exactly 9 Padas (matching 9 Navamsas).',
      explanationTa: '30° ÷ 3°20′ = 9 பாதங்கள் (நவாம்சப் பிரிவுகளுக்கும் சமம்).',
    },
  },
  {
    id: 'mod-3',
    level: 'intermediate',
    chapterNo: '03',
    titleEn: 'Vimsottari Dasa Balance & 80-Year Timing',
    titleTa: 'விம்சோத்தரி திசை இருப்பு மற்றும் பலன் கணிப்பு',
    durationEn: '30 min study',
    durationTa: '30 நிமிடம்',
    summaryEn: 'Calculate birth Dasa balance from the remaining arc of the Moon, then layer Mahadasa, Bhukti, and Gocharam transits.',
    summaryTa: 'சந்திரனின் மீதி தூரத்தில் இருந்து திசை இருப்பைக் கணித்து, திசை–புத்தி மற்றும் கோச்சாரத்தைப் பொருத்தும் முறை.',
    keyPointsEn: [
      'Total Vimsottari cycle is 120 years (Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17).',
      'Bhukti duration = (Mahadasa years × Bhukti lord years) / 120.',
      'Always read Dasa promise alongside Jupiter (Guru) and Saturn (Sani) transits from Moon.',
    ],
    keyPointsTa: [
      'மொத்த விம்சோத்தரி சுழற்சி 120 ஆண்டுகள்.',
      'புத்தி காலம் = (மகாதிசை ஆண்டு × புத்தி நாதன் ஆண்டு) ÷ 120.',
      'திசை–புத்தி பலனுடன் குரு, சனி கோச்சாரத்தையும் இணைத்துப் பார்க்க வேண்டும்.',
    ],
    videoUrl: 'https://www.youtube.com/results?search_query=Vimsottari+dasa+calculation+tamil+jothidam',
    videoLabelEn: 'Watch Dasa–Bhukti Workshop',
    quiz: {
      questionEn: 'Which planet governs the longest Mahadasa in the Vimsottari system?',
      questionTa: 'விம்சோத்தரி முறையில் மிக நீண்ட மகாதிசையைக் கொண்ட கிரகம் எது?',
      optionsEn: ['Saturn (19 yrs)', 'Venus (20 yrs)', 'Rahu (18 yrs)', 'Jupiter (16 yrs)'],
      optionsTa: ['சனி (19 ஆண்டுகள்)', 'சுக்கிரன் (20 ஆண்டுகள்)', 'ராகு (18 ஆண்டுகள்)', 'குரு (16 ஆண்டுகள்)'],
      correctIndex: 1,
      explanationEn: 'Venus (Sukra) Mahadasa spans 20 full years — the longest in Vimsottari Dasa.',
      explanationTa: 'சுக்கிர மகாதிசை 20 ஆண்டுகள் கொண்ட மிக நீண்ட திசையாகும்.',
    },
  },
  {
    id: 'mod-4',
    level: 'intermediate',
    chapterNo: '04',
    titleEn: 'Reading Ashtakavarga Bindus & Gocharam',
    titleTa: 'அஷ்டகவர்க்க பரல்கள் மற்றும் கோச்சார பலன்',
    durationEn: '26 min study',
    durationTa: '26 நிமிடம்',
    summaryEn: 'Use Sarvashtakavarga totals (average 28 bindus per sign; 337 total) to judge how strongly transiting Saturn and Jupiter affect each house.',
    summaryTa: 'ஒவ்வொரு ராசியிலும் உள்ள சர்வாஷ்டகவர்க்க பரல்களைக் கொண்டு சனி, குரு பெயர்ச்சிகளின் வலிமையை அறிதல்.',
    keyPointsEn: [
      'Total Sarvashtakavarga bindus across all 12 signs always equals 337.',
      'Signs with 30+ bindus generally cushion difficult transits and amplify growth.',
      'Signs below 25 bindus need extra patience during Ashtama or Ezharai Sani.',
    ],
    keyPointsTa: [
      '12 ராசிகளின் மொத்த பரல்கள் எப்போதும் 337 ஆக இருக்கும்.',
      '30-க்கும் மேற்பட்ட பரல்கள் உள்ள வீடுகள் நல்ல பலனைத் தரும்.',
      '25-க்கும் குறைவான பரல்கள் உள்ள ராசிகளில் கோச்சார சஞ்சாரம் கவனமாகக் கையாளப்பட வேண்டும்.',
    ],
    videoUrl: 'https://www.youtube.com/results?search_query=Ashtakavarga+Tamil+astrology',
    videoLabelEn: 'Watch Ashtakavarga Guide',
    quiz: {
      questionEn: 'What is the constant sum of Sarvashtakavarga bindus across all 12 Rasis?',
      questionTa: '12 ராசிகளின் மொத்த சர்வாஷ்டகவர்க்க பரல்களின் கூட்டுத்தொகை என்ன?',
      optionsEn: ['300', '337', '360', '288'],
      optionsTa: ['300', '337', '360', '288'],
      correctIndex: 1,
      explanationEn: 'All 7 planets plus Lagna always distribute exactly 337 bindus in Sarvashtakavarga.',
      explanationTa: 'சர்வாஷ்டகவர்க்கத்தில் மொத்த பரல்கள் எப்போதும் 337 ஆகும்.',
    },
  },
  {
    id: 'mod-5',
    level: 'advanced',
    chapterNo: '05',
    titleEn: '10-Porutham Mastery, Rajju & Dasa Sandhi',
    titleTa: 'திருமணப் பொருத்தம், ரஜ்ஜு மற்றும் தசா சந்தி',
    durationEn: '35 min study',
    durationTa: '35 நிமிடம்',
    summaryEn: 'Master strict Bride-to-Groom star counting, Rajju & Vedhai dealbreakers, Chevvai Dosham cancellations, and Papasamyam balance.',
    summaryTa: 'பெண்ணில் இருந்து ஆண் நட்சத்திர எண்ணிக்கை, ரஜ்ஜு/வேதை விலக்குகள், செவ்வாய் தோஷ நிவர்த்தி மற்றும் பாப சாம்யம்.',
    keyPointsEn: [
      'Always count Dinam, Mahendram, and Stree Deerkham from Bride’s star to Groom’s star.',
      'Rajju (Siro, Kanta, Udara, Kati, Pada) and Vedhai must both be clear before approving a match.',
      'Verify Chevvai Dosham from Lagna, Moon, AND Venus, checking Jupiter aspects and own/exalted signs.',
    ],
    keyPointsTa: [
      'தினம், மகேந்திரம், ஸ்திரீ தீர்க்கம் ஆகியவை எப்போதும் பெண்ணில் இருந்து ஆண் வரை எண்ணப்பட வேண்டும்.',
      'ரஜ்ஜு மற்றும் வேதை ஆகிய இரண்டும் கட்டாயப் பொருத்தங்கள்.',
      'செவ்வாய் தோஷத்தை லக்னம், சந்திரன், சுக்கிரன் மூன்றிலும் பார்த்து குரு பார்வை நிவர்த்தியை சரிபார்க்கவும்.',
    ],
    videoUrl: 'https://www.youtube.com/results?search_query=10+porutham+rajju+dasa+sandhi+tamil',
    videoLabelEn: 'Watch Porutham Case Studies',
    quiz: {
      questionEn: 'In Tamil marriage matching, in which direction are Dinam and Mahendram counted?',
      questionTa: 'தமிழ் திருமணப் பொருத்தத்தில் தினம் மற்றும் மகேந்திரம் எந்த வரிசையில் எண்ணப்படுகின்றன?',
      optionsEn: ['Groom star to Bride star', 'Bride star to Groom star', 'Lagna to Moon', 'Sun star to Moon star'],
      optionsTa: ['ஆணில் இருந்து பெண்', 'பெண்ணில் இருந்து ஆண்', 'லக்னத்தில் இருந்து சந்திரன்', 'சூரியனில் இருந்து சந்திரன்'],
      correctIndex: 1,
      explanationEn: 'All classical Tamil star Poruthams are counted inclusively from the Bride’s Nakshatra to the Groom’s Nakshatra.',
      explanationTa: 'பெண்ணின் நட்சத்திரத்தில் இருந்து ஆணின் நட்சத்திரம் வரை எண்ணுவதே மரபு.',
    },
  },
];
