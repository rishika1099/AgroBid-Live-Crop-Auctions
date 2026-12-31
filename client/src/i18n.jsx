import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Each entry: English, Hindi, Tamil. To add a language, add a column and a LANGUAGES entry.
export const LANGUAGES = [['en', 'English'], ['hi', 'हिन्दी'], ['ta', 'தமிழ்']];

const STRINGS = {
  tagline: ['Sell your harvest to the highest bidder', 'अपनी फसल सबसे ऊँची बोली पर बेचें', 'உங்கள் விளைச்சலை அதிக விலை கேட்பவருக்கு விற்கவும்'],
  intro: ['Farmers list their produce for a fixed time. Buyers bid. No middlemen.', 'किसान तय समय के लिए उपज नीलामी में रखते हैं। खरीदार बोली लगाते हैं। कोई बिचौलिया नहीं।', 'விவசாயிகள் குறிப்பிட்ட நேரத்திற்கு விளைபொருளை ஏலம் விடுகிறார்கள். வாங்குவோர் ஏலம் கேட்கிறார்கள். இடைத்தரகர் இல்லை.'],
  login: ['Log in', 'लॉग इन', 'உள்நுழைய'],
  signup: ['Sign up', 'खाता बनाएँ', 'பதிவு செய்ய'],
  signout: ['Sign out', 'लॉग आउट', 'வெளியேறு'],
  as_farmer: ["I'm a farmer", 'मैं किसान हूँ', 'நான் விவசாயி'],
  as_buyer: ["I'm a buyer", 'मैं खरीदार हूँ', 'நான் வாங்குபவர்'],
  farmer: ['Farmer', 'किसान', 'விவசாயி'],
  buyer: ['Buyer', 'खरीदार', 'வாங்குபவர்'],
  name: ['Name', 'नाम', 'பெயர்'],
  email: ['Email', 'ईमेल', 'மின்னஞ்சல்'],
  password: ['Password', 'पासवर्ड', 'கடவுச்சொல்'],
  password_help: ['At least 8 characters', 'कम से कम 8 अक्षर', 'குறைந்தது 8 எழுத்துகள்'],
  phone: ['Phone', 'फ़ोन', 'தொலைபேசி'],
  city: ['City or village', 'शहर या गाँव', 'நகரம் அல்லது கிராமம்'],
  profile: ['Profile', 'प्रोफ़ाइल', 'சுயவிவரம்'],
  auctions: ['Auctions', 'नीलामियाँ', 'ஏலங்கள்'],
  create: ['Create auction', 'नीलामी बनाएँ', 'ஏலம் உருவாக்கு'],
  my_sales: ['My sales', 'मेरी बिक्री', 'என் விற்பனை'],
  my_bids: ['My bids', 'मेरी बोलियाँ', 'என் ஏலக் கேட்புகள்'],
  save: ['Save', 'सहेजें', 'சேமி'],
  saved: ['Saved', 'सहेजा गया', 'சேமிக்கப்பட்டது'],
  submit: ['Submit', 'जमा करें', 'சமர்ப்பி'],
  all_crops: ['All crops', 'सभी फसलें', 'அனைத்து பயிர்கள்'],
  live: ['Live now', 'अभी चालू', 'இப்போது நடப்பவை'],
  upcoming: ['Starting soon', 'जल्द शुरू', 'விரைவில் தொடங்குபவை'],
  past: ['Past completed auctions', 'पूरी हो चुकी नीलामियाँ', 'முடிந்த ஏலங்கள்'],
  none: ['Nothing here yet', 'अभी यहाँ कुछ नहीं है', 'இங்கு இன்னும் எதுவும் இல்லை'],
  posted_by: ['Posted by', 'विक्रेता', 'பதிவிட்டவர்'],
  start_price: ['Start price', 'शुरुआती कीमत', 'தொடக்க விலை'],
  current_bid: ['Current bid', 'मौजूदा बोली', 'தற்போதைய ஏலத்தொகை'],
  sold_for: ['Sold for', 'बिक्री कीमत', 'விற்ற விலை'],
  not_sold: ['Not sold', 'नहीं बिका', 'விற்கவில்லை'],
  no_bids: ['No bids yet', 'अभी कोई बोली नहीं', 'இன்னும் ஏலம் கேட்கப்படவில்லை'],
  quantity: ['Quantity', 'मात्रा', 'அளவு'],
  ends_in: ['Ends in', 'समाप्ति में', 'முடிய'],
  starts_in: ['Starts in', 'शुरू होने में', 'தொடங்க'],
  completed: ['Completed', 'पूरी हुई', 'முடிந்தது'],
  d: ['d', 'दिन', 'நா'],
  h: ['h', 'घं', 'ம'],
  m: ['m', 'मि', 'நி'],
  s: ['s', 'से', 'வி'],
  new_auction: ['New auction', 'नई नीलामी', 'புதிய ஏலம்'],
  crop: ['Crop', 'फसल', 'பயிர்'],
  start_date: ['Start date', 'शुरू होने की तारीख', 'தொடங்கும் நேரம்'],
  hours: ['Auction hours', 'नीलामी के घंटे', 'ஏல மணிநேரம்'],
  minutes: ['Auction minutes', 'नीलामी के मिनट', 'ஏல நிமிடங்கள்'],
  description: ['Description', 'विवरण', 'விவரம்'],
  harvest_date: ['Harvest date', 'कटाई की तारीख', 'அறுவடை தேதி'],
  add_photo: ['Add photo', 'फ़ोटो जोड़ें', 'புகைப்படம் சேர்'],
  sample_photo: ['Sample photo', 'नमूना फ़ोटो', 'மாதிரி புகைப்படம்'],
  change_photo: ['Change photo', 'फ़ोटो बदलें', 'புகைப்படத்தை மாற்று'],
  minimum: ['Minimum {x} for the whole lot', 'पूरे माल के लिए कम से कम {x}', 'மொத்த அளவிற்கும் குறைந்தபட்சம் {x}'],
  fee_note: ['AgroBid keeps {p}% of the winning bid. If it sells at the start price, you receive {x}.', 'AgroBid जीतने वाली बोली का {p}% रखता है। शुरुआती कीमत पर बिकने पर आपको {x} मिलेंगे।', 'வெற்றி ஏலத்தொகையில் {p}% AgroBid எடுத்துக்கொள்ளும். தொடக்க விலையில் விற்றால் உங்களுக்கு {x} கிடைக்கும்.'],
  details: ['Details', 'विवरण', 'விவரங்கள்'],
  bid_amount: ['Bid amount', 'बोली की रकम', 'ஏலத்தொகை'],
  place_bid: ['Place bid', 'बोली लगाएँ', 'ஏலம் கேள்'],
  bid_ok: ['Bid placed successfully!', 'बोली लग गई!', 'ஏலம் பதிவானது!'],
  next_bid: ['Bid {x} or more for the whole lot', 'पूरे माल के लिए {x} या अधिक की बोली लगाएँ', 'மொத்த அளவிற்கும் {x} அல்லது அதற்கு மேல் கேட்கவும்'],
  last_bids: ['Last 10 bids', 'पिछली 10 बोलियाँ', 'கடைசி 10 ஏலங்கள்'],
  winning: ['You have the highest bid', 'आपकी बोली सबसे ऊँची है', 'உங்கள் ஏலமே அதிகம்'],
  outbid: ['You have been outbid', 'किसी ने आपसे ऊँची बोली लगाई है', 'வேறொருவர் அதிகம் கேட்டுள்ளார்'],
  won: ['You won', 'आप जीत गए', 'நீங்கள் வென்றீர்கள்'],
  lost: ['You did not win', 'आप नहीं जीते', 'நீங்கள் வெல்லவில்லை'],
  my_bid: ['Your highest bid', 'आपकी सबसे ऊँची बोली', 'உங்கள் அதிகபட்ச ஏலம்'],
  contact_buyer: ['Arrange delivery with the buyer', 'खरीदार से डिलीवरी तय करें', 'வாங்குபவருடன் விநியோகத்தை முடிவு செய்யவும்'],
  contact_farmer: ['Arrange delivery with the farmer', 'किसान से डिलीवरी तय करें', 'விவசாயியுடன் விநியோகத்தை முடிவு செய்யவும்'],
  fee: ['AgroBid fee', 'AgroBid शुल्क', 'AgroBid கட்டணம்'],
  earned: ['You receive', 'आपको मिलेंगे', 'உங்களுக்குக் கிடைப்பது'],
  sold_count: ['Lots sold', 'बिके हुए माल', 'விற்ற ஏலங்கள்'],
  above_start: ['Above start price', 'शुरुआती कीमत से ज़्यादा', 'தொடக்க விலைக்கு மேல்'],
  review: ['Review', 'समीक्षा', 'மதிப்புரை'],
  rating: ['Rating', 'रेटिंग', 'மதிப்பீடு'],
  write_review: ['How was the produce?', 'उपज कैसी थी?', 'விளைபொருள் எப்படி இருந்தது?'],
  write_reply: ['Reply to this review', 'इस समीक्षा का जवाब दें', 'இந்த மதிப்புரைக்கு பதிலளிக்கவும்'],
  reply_from: ['Reply from the farmer', 'किसान का जवाब', 'விவசாயியின் பதில்'],
  saved_auctions: ['Saved', 'सहेजी हुई', 'சேமித்தவை'],
  save_auction: ['Save this auction', 'यह नीलामी सहेजें', 'இந்த ஏலத்தை சேமி'],
  search: ['Search crops, farmers or places', 'फसल, किसान या जगह खोजें', 'பயிர், விவசாயி அல்லது ஊர் தேடவும்'],
  no_match: ['No auctions match your search', 'आपकी खोज से कोई नीलामी नहीं मिली', 'உங்கள் தேடலுக்கு ஏலம் எதுவும் இல்லை'],
  per_kg: ['{x} per kg', '{x} प्रति किलो', 'கிலோவுக்கு {x}'],
  step_list: ['List your crop', 'फसल सूची में डालें', 'பயிரைப் பட்டியலிடுங்கள்'],
  step_list_text: ['The farmer sets the start price and how long the auction runs.', 'किसान शुरुआती कीमत और नीलामी का समय तय करता है।', 'தொடக்க விலையையும் ஏல நேரத்தையும் விவசாயி முடிவு செய்வார்.'],
  step_bid: ['Buyers bid', 'खरीदार बोली लगाते हैं', 'வாங்குவோர் ஏலம் கேட்பார்கள்'],
  step_bid_text: ['Each bid must beat the last one, and everyone can see it.', 'हर बोली पिछली से ऊँची होनी चाहिए, और सब उसे देख सकते हैं।', 'ஒவ்வொரு ஏலமும் முந்தையதை விட அதிகமாக இருக்க வேண்டும். அனைவரும் பார்க்கலாம்.'],
  step_sell: ['Highest bid wins', 'सबसे ऊँची बोली जीतती है', 'அதிக ஏலம் வெல்லும்'],
  step_sell_text: ['Farmer and buyer deal directly. AgroBid keeps {p}%.', 'किसान और खरीदार सीधे सौदा करते हैं। AgroBid {p}% रखता है।', 'விவசாயியும் வாங்குபவரும் நேரடியாக பேசுவார்கள். AgroBid {p}% எடுத்துக்கொள்ளும்.'],
  check_record: ['Check the bid record', 'बोलियों का रिकॉर्ड जाँचें', 'ஏலப் பதிவை சரிபார்'],
  record_ok: ['All {n} bids match their codes. Nothing was changed.', 'सभी {n} बोलियाँ अपने कोड से मेल खाती हैं। कुछ नहीं बदला गया।', '{n} ஏலங்களும் குறியீடுகளுடன் பொருந்துகின்றன. எதுவும் மாற்றப்படவில்லை.'],
  record_bad: ['This record does not match its codes. A bid may have been changed.', 'यह रिकॉर्ड कोड से मेल नहीं खाता। कोई बोली बदली गई हो सकती है।', 'இந்தப் பதிவு குறியீடுகளுடன் பொருந்தவில்லை. ஒரு ஏலம் மாற்றப்பட்டிருக்கலாம்.'],
  code: ['Code', 'कोड', 'குறியீடு'],
  demo_note: ['This is a demo. Try it with a sample account. Everything resets when the site restarts, so do not enter real details.', 'यह एक डेमो है। नमूना खाते से आज़माएँ। साइट दोबारा शुरू होने पर सब कुछ मिट जाता है, इसलिए असली जानकारी न डालें।', 'இது ஒரு டெமோ. மாதிரி கணக்கில் முயன்று பாருங்கள். தளம் மீண்டும் தொடங்கும்போது எல்லாம் அழிந்துவிடும், எனவே உண்மையான விவரங்களை உள்ளிட வேண்டாம்.'],
  demo_farmer: ['Try as a farmer', 'किसान बनकर देखें', 'விவசாயியாக முயல்க'],
  demo_buyer: ['Try as a buyer', 'खरीदार बनकर देखें', 'வாங்குபவராக முயல்க'],
  language: ['Language', 'भाषा', 'மொழி'],
  menu: ['Menu', 'मेनू', 'பட்டி'],
  crop_wheat: ['Wheat', 'गेहूँ', 'கோதுமை'],
  crop_rice: ['Rice', 'चावल', 'அரிசி'],
  crop_maize: ['Maize', 'मक्का', 'மக்காச்சோளம்'],
  crop_potato: ['Potato', 'आलू', 'உருளைக்கிழங்கு'],
  crop_onion: ['Onion', 'प्याज़', 'வெங்காயம்'],
  crop_tomato: ['Tomato', 'टमाटर', 'தக்காளி'],
  crop_banana: ['Banana', 'केला', 'வாழைப்பழம்'],
  crop_mango: ['Mango', 'आम', 'மாம்பழம்'],
  crop_grapes: ['Grapes', 'अंगूर', 'திராட்சை'],
  err_invalid: ['Please check what you entered', 'कृपया भरी हुई जानकारी जाँचें', 'உள்ளிட்டதை சரிபார்க்கவும்'],
  err_login_required: ['Please log in again', 'कृपया फिर से लॉग इन करें', 'மீண்டும் உள்நுழையவும்'],
  err_bad_login: ['Wrong email or password', 'ईमेल या पासवर्ड गलत है', 'மின்னஞ்சல் அல்லது கடவுச்சொல் தவறு'],
  err_email_taken: ['This email already has an account', 'इस ईमेल से खाता पहले से है', 'இந்த மின்னஞ்சலில் ஏற்கனவே கணக்கு உள்ளது'],
  err_too_many: ['Too many tries. Wait 15 minutes.', 'बहुत बार कोशिश हुई। 15 मिनट रुकें।', 'பல முறை முயன்றுவிட்டீர்கள். 15 நிமிடம் காத்திருக்கவும்.'],
  err_not_found: ['Not found', 'नहीं मिला', 'கிடைக்கவில்லை'],
  err_farmer_only: ['Only farmers can do this', 'यह केवल किसान कर सकते हैं', 'விவசாயிகள் மட்டுமே இதைச் செய்யலாம்'],
  err_buyer_only: ['Only buyers can do this', 'यह केवल खरीदार कर सकते हैं', 'வாங்குபவர்கள் மட்டுமே இதைச் செய்யலாம்'],
  err_start_in_past: ['The start time has passed', 'शुरू होने का समय बीत चुका है', 'தொடங்கும் நேரம் கடந்துவிட்டது'],
  err_start_too_far: ['Start within the next 90 days', 'अगले 90 दिनों में शुरू करें', 'அடுத்த 90 நாட்களுக்குள் தொடங்கவும்'],
  err_harvest_in_future: ['The harvest date cannot be in the future', 'कटाई की तारीख भविष्य की नहीं हो सकती', 'அறுவடை தேதி எதிர்காலமாக இருக்க முடியாது'],
  err_below_baseline: ['The start price must be at least {x}', 'शुरुआती कीमत कम से कम {x} होनी चाहिए', 'தொடக்க விலை குறைந்தது {x} இருக்க வேண்டும்'],
  err_bad_image: ['Use a JPEG, PNG or WebP photo', 'JPEG, PNG या WebP फ़ोटो चुनें', 'JPEG, PNG அல்லது WebP புகைப்படம் பயன்படுத்தவும்'],
  err_too_large: ['The photo is too large', 'फ़ोटो बहुत बड़ी है', 'புகைப்படம் மிகப் பெரியது'],
  err_not_started: ['This auction has not started', 'नीलामी अभी शुरू नहीं हुई', 'ஏலம் இன்னும் தொடங்கவில்லை'],
  err_ended: ['This auction has ended', 'नीलामी समाप्त हो चुकी है', 'ஏலம் முடிந்துவிட்டது'],
  err_already_leading: ['You already have the highest bid', 'आपकी बोली पहले से सबसे ऊँची है', 'ஏற்கனவே உங்கள் ஏலமே அதிகம்'],
  err_bid_too_low: ['Bid at least {x}', 'कम से कम {x} की बोली लगाएँ', 'குறைந்தது {x} கேட்கவும்'],
  err_cannot_review: ['You cannot review this sale', 'आप इस बिक्री की समीक्षा नहीं कर सकते', 'இந்த விற்பனையை நீங்கள் மதிப்பிட முடியாது'],
  err_cannot_reply: ['You cannot reply to this', 'आप इसका जवाब नहीं दे सकते', 'இதற்கு நீங்கள் பதிலளிக்க முடியாது'],
  err_offline: ['No connection. Try again.', 'कनेक्शन नहीं है। फिर कोशिश करें।', 'இணைப்பு இல்லை. மீண்டும் முயலவும்.'],
  err_server: ['Something went wrong. Try again.', 'कुछ गड़बड़ हुई। फिर कोशिश करें।', 'ஏதோ தவறு நடந்தது. மீண்டும் முயலவும்.'],
};

const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);

const stored = () => {
  try { return localStorage.getItem('language'); } catch { return null; }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const wanted = stored() ?? navigator.language.slice(0, 2);
    return LANGUAGES.some(([code]) => code === wanted) ? wanted : 'en';
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('language', language); } catch { /* private browsing */ }
  }, [language]);

  const value = useMemo(() => {
    const column = LANGUAGES.findIndex(([code]) => code === language);
    const locale = `${language}-IN`;
    const t = (key, values = {}) => {
      const s = STRINGS[key]?.[column] ?? key;
      return s.replace(/\{(\w+)\}/g, (_, name) => values[name]);
    };
    const money = (n) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
    return {
      language,
      setLanguage,
      t,
      money,
      date: (d) => new Date(d).toLocaleDateString(locale, { dateStyle: 'medium', timeZone: 'UTC' }),
      time: (d) => new Date(d).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'medium' }),
      duration: (ms) => {
        const total = Math.max(0, Math.ceil(ms / 1000));
        const parts = [[Math.floor(total / 86400), 'd'], [Math.floor(total / 3600) % 24, 'h'],
          [Math.floor(total / 60) % 60, 'm'], [total % 60, 's']];
        return parts.slice(parts.findIndex(([n], i) => n > 0 || i === 3)).map(([n, u]) => `${n} ${t(u)}`).join(' ');
      },
      error: (e) => {
        const key = `err_${e?.code}`;
        return t(STRINGS[key] ? key : 'err_server', { x: e?.minimum ? money(e.minimum) : '' });
      },
    };
  }, [language]);
  return <LanguageContext value={value}>{children}</LanguageContext>;
}
