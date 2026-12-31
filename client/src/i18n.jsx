import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Each entry: English, Hindi, Telugu. To add a language, add a column and a LANGUAGES entry.
export const LANGUAGES = [['en', 'English'], ['hi', 'हिन्दी'], ['te', 'తెలుగు']];

const STRINGS = {
  tagline: ['Sell your harvest to the highest bidder', 'अपनी फसल सबसे ऊँची बोली पर बेचें', 'మీ పంటను అత్యధిక ధర ఇచ్చేవారికి అమ్మండి'],
  intro: ['Farmers list their produce for a fixed time. Buyers bid. No middlemen.', 'किसान तय समय के लिए उपज नीलामी में रखते हैं। खरीदार बोली लगाते हैं। कोई बिचौलिया नहीं।', 'రైతులు నిర్ణీత సమయానికి పంటను వేలానికి పెడతారు. కొనేవారు వేలం పాడతారు. దళారులు లేరు.'],
  login: ['Log in', 'लॉग इन', 'లాగిన్'],
  signup: ['Sign up', 'खाता बनाएँ', 'ఖాతా తెరవండి'],
  signout: ['Sign out', 'लॉग आउट', 'లాగౌట్'],
  as_farmer: ["I'm a farmer", 'मैं किसान हूँ', 'నేను రైతును'],
  as_buyer: ["I'm a buyer", 'मैं खरीदार हूँ', 'నేను కొనుగోలుదారుని'],
  farmer: ['Farmer', 'किसान', 'రైతు'],
  buyer: ['Buyer', 'खरीदार', 'కొనుగోలుదారు'],
  name: ['Name', 'नाम', 'పేరు'],
  email: ['Email', 'ईमेल', 'ఈమెయిల్'],
  password: ['Password', 'पासवर्ड', 'పాస్‌వర్డ్'],
  password_help: ['At least 8 characters', 'कम से कम 8 अक्षर', 'కనీసం 8 అక్షరాలు'],
  phone: ['Phone', 'फ़ोन', 'ఫోన్'],
  city: ['City or village', 'शहर या गाँव', 'నగరం లేదా గ్రామం'],
  profile: ['Profile', 'प्रोफ़ाइल', 'ప్రొఫైల్'],
  auctions: ['Auctions', 'नीलामियाँ', 'వేలాలు'],
  my_sales: ['My sales', 'मेरी बिक्री', 'నా అమ్మకాలు'],
  my_bids: ['My bids', 'मेरी बोलियाँ', 'నా బిడ్లు'],
  save: ['Save', 'सहेजें', 'సేవ్ చేయండి'],
  saved: ['Saved', 'सहेजा गया', 'సేవ్ అయింది'],
  submit: ['Submit', 'जमा करें', 'సమర్పించండి'],
  all_crops: ['All crops', 'सभी फसलें', 'అన్ని పంటలు'],
  live: ['Live now', 'अभी चालू', 'ఇప్పుడు జరుగుతున్నవి'],
  upcoming: ['Starting soon', 'जल्द शुरू', 'త్వరలో మొదలయ్యేవి'],
  past: ['Past completed auctions', 'पूरी हो चुकी नीलामियाँ', 'ముగిసిన వేలాలు'],
  none: ['Nothing here yet', 'अभी यहाँ कुछ नहीं है', 'ఇక్కడ ఇంకా ఏమీ లేదు'],
  posted_by: ['Posted by', 'विक्रेता', 'అమ్మేవారు'],
  start_price: ['Start price', 'शुरुआती कीमत', 'ప్రారంభ ధర'],
  current_bid: ['Current bid', 'मौजूदा बोली', 'ప్రస్తుత బిడ్'],
  sold_for: ['Sold for', 'बिक्री कीमत', 'అమ్ముడైన ధర'],
  not_sold: ['Not sold', 'नहीं बिका', 'అమ్ముడుపోలేదు'],
  no_bids: ['No bids yet', 'अभी कोई बोली नहीं', 'ఇంకా బిడ్లు లేవు'],
  quantity: ['Quantity', 'मात्रा', 'పరిమాణం'],
  ends_in: ['Ends in', 'समाप्ति में', 'ముగియడానికి'],
  starts_in: ['Starts in', 'शुरू होने में', 'మొదలవడానికి'],
  completed: ['Completed', 'पूरी हुई', 'ముగిసింది'],
  d: ['d', 'दिन', 'రో'],
  h: ['h', 'घं', 'గం'],
  m: ['m', 'मि', 'ని'],
  s: ['s', 'से', 'సె'],
  crop: ['Crop', 'फसल', 'పంట'],
  start_date: ['Start date', 'शुरू होने की तारीख', 'ప్రారంభ సమయం'],
  hours: ['Auction hours', 'नीलामी के घंटे', 'వేలం గంటలు'],
  minutes: ['Auction minutes', 'नीलामी के मिनट', 'వేలం నిమిషాలు'],
  description: ['Description', 'विवरण', 'వివరణ'],
  harvest_date: ['Harvest date', 'कटाई की तारीख', 'కోత తేదీ'],
  add_photo: ['Add photo', 'फ़ोटो जोड़ें', 'ఫోటో జోడించండి'],
  sample_photo: ['Sample photo', 'नमूना फ़ोटो', 'నమూనా ఫోటో'],
  change_photo: ['Change photo', 'फ़ोटो बदलें', 'ఫోటో మార్చండి'],
  minimum: ['Minimum {x} for the whole lot', 'पूरे माल के लिए कम से कम {x}', 'మొత్తం సరుకుకు కనీసం {x}'],
  fee_note: ['AgroBid keeps {p}% of the winning bid. If it sells at the start price, you receive {x}.', 'AgroBid जीतने वाली बोली का {p}% रखता है। शुरुआती कीमत पर बिकने पर आपको {x} मिलेंगे।', 'గెలిచిన బిడ్‌లో {p}% AgroBid తీసుకుంటుంది. ప్రారంభ ధరకు అమ్ముడైతే మీకు {x} వస్తాయి.'],
  details: ['Details', 'विवरण', 'వివరాలు'],
  bid_amount: ['Bid amount', 'बोली की रकम', 'బిడ్ మొత్తం'],
  place_bid: ['Place bid', 'बोली लगाएँ', 'బిడ్ వేయండి'],
  bid_ok: ['Bid placed successfully!', 'बोली लग गई!', 'మీ బిడ్ నమోదైంది!'],
  next_bid: ['Bid {x} or more for the whole lot', 'पूरे माल के लिए {x} या अधिक की बोली लगाएँ', 'మొత్తం సరుకుకు {x} లేదా అంతకంటే ఎక్కువ బిడ్ వేయండి'],
  last_bids: ['Last 10 bids', 'पिछली 10 बोलियाँ', 'చివరి 10 బిడ్లు'],
  winning: ['You have the highest bid', 'आपकी बोली सबसे ऊँची है', 'మీ బిడ్ అత్యధికం'],
  outbid: ['You have been outbid', 'किसी ने आपसे ऊँची बोली लगाई है', 'మరొకరు మీకంటే ఎక్కువ బిడ్ వేశారు'],
  won: ['You won', 'आप जीत गए', 'మీరు గెలిచారు'],
  lost: ['You did not win', 'आप नहीं जीते', 'మీరు గెలవలేదు'],
  my_bid: ['Your highest bid', 'आपकी सबसे ऊँची बोली', 'మీ అత్యధిక బిడ్'],
  fee: ['AgroBid fee', 'AgroBid शुल्क', 'AgroBid రుసుము'],
  earned: ['You receive', 'आपको मिलेंगे', 'మీకు వచ్చేది'],
  sold_count: ['Lots sold', 'बिके हुए माल', 'అమ్ముడైన సరుకులు'],
  above_start: ['Above start price', 'शुरुआती कीमत से ज़्यादा', 'ప్రారంభ ధర కంటే ఎక్కువ'],
  review: ['Review', 'समीक्षा', 'సమీక్ష'],
  rating: ['Rating', 'रेटिंग', 'రేటింగ్'],
  write_review: ['How was the produce?', 'उपज कैसी थी?', 'పంట ఎలా ఉంది?'],
  write_reply: ['Reply to this review', 'इस समीक्षा का जवाब दें', 'ఈ సమీక్షకు జవాబు ఇవ్వండి'],
  reply_from: ['Reply from the farmer', 'किसान का जवाब', 'రైతు జవాబు'],
  saved_auctions: ['Saved', 'सहेजी हुई', 'సేవ్ చేసినవి'],
  save_auction: ['Save this auction', 'यह नीलामी सहेजें', 'ఈ వేలాన్ని సేవ్ చేయండి'],
  search: ['Search crops, farmers or places', 'फसल, किसान या जगह खोजें', 'పంట, రైతు లేదా ఊరు వెతకండి'],
  no_match: ['No auctions match your search', 'आपकी खोज से कोई नीलामी नहीं मिली', 'మీ వెతుకులాటకు సరిపోయే వేలాలు లేవు'],
  per_kg: ['{x} per kg', '{x} प्रति किलो', 'కిలోకు {x}'],
  step_list: ['List your crop', 'फसल सूची में डालें', 'పంటను వేలానికి పెట్టండి'],
  step_list_text: ['The farmer sets the start price and how long the auction runs.', 'किसान शुरुआती कीमत और नीलामी का समय तय करता है।', 'ప్రారంభ ధరను, వేలం సమయాన్ని రైతే నిర్ణయిస్తారు.'],
  step_bid: ['Buyers bid', 'खरीदार बोली लगाते हैं', 'కొనేవారు బిడ్ వేస్తారు'],
  step_bid_text: ['Each bid must beat the last one, and everyone can see it.', 'हर बोली पिछली से ऊँची होनी चाहिए, और सब उसे देख सकते हैं।', 'ప్రతి బిడ్ ముందుదాని కంటే ఎక్కువ ఉండాలి. అందరూ చూడవచ్చు.'],
  step_sell: ['Highest bid wins', 'सबसे ऊँची बोली जीतती है', 'అత్యధిక బిడ్ గెలుస్తుంది'],
  step_sell_text: ['Farmer and buyer deal directly. AgroBid keeps {p}%.', 'किसान और खरीदार सीधे सौदा करते हैं। AgroBid {p}% रखता है।', 'రైతు, కొనుగోలుదారు నేరుగా మాట్లాడుకుంటారు. AgroBid {p}% తీసుకుంటుంది.'],
  check_record: ['Check the bid record', 'बोलियों का रिकॉर्ड जाँचें', 'బిడ్ల రికార్డును తనిఖీ చేయండి'],
  record_ok: ['All {n} bids match their codes. Nothing was changed.', 'सभी {n} बोलियाँ अपने कोड से मेल खाती हैं। कुछ नहीं बदला गया।', 'మొత్తం {n} బిడ్లు వాటి కోడ్‌లతో సరిపోయాయి. ఏదీ మారలేదు.'],
  record_bad: ['This record does not match its codes. A bid may have been changed.', 'यह रिकॉर्ड कोड से मेल नहीं खाता। कोई बोली बदली गई हो सकती है।', 'ఈ రికార్డు కోడ్‌లతో సరిపోలేదు. ఏదైనా బిడ్‌ను మార్చి ఉండవచ్చు.'],
  code: ['Code', 'कोड', 'కోడ్'],
  signup_note: ['Accounts and listings are cleared from time to time.', 'खाते और नीलामियाँ समय-समय पर हटा दी जाती हैं।', 'ఖాతాలు, వేలాలు అప్పుడప్పుడు తొలగించబడతాయి.'],
  demo_farmer: ['Try as a farmer', 'किसान बनकर देखें', 'రైతుగా చూడండి'],
  demo_buyer: ['Try as a buyer', 'खरीदार बनकर देखें', 'కొనుగోలుదారుగా చూడండి'],
  shop: ['Shop', 'दुकान', 'దుకాణం'],
  sell: ['Sell', 'बेचें', 'అమ్మండి'],
  sell_auction: ['Auction', 'नीलामी', 'వేలం'],
  sell_fixed: ['Fixed price', 'तय कीमत', 'స్థిర ధర'],
  price_per_kg: ['Price per kg', 'प्रति किलो कीमत', 'కిలో ధర'],
  minimum_kg: ['Minimum {x} per kg', 'कम से कम {x} प्रति किलो', 'కిలోకు కనీసం {x}'],
  fee_note_fixed: ['AgroBid keeps {p}% of each sale. Buyers choose how many kg they want.', 'AgroBid हर बिक्री का {p}% रखता है। खरीदार तय करते हैं कि कितने किलो चाहिए।', 'ప్రతి అమ్మకంలో {p}% AgroBid తీసుకుంటుంది. ఎన్ని కిలోలు కావాలో కొనేవారు ఎంచుకుంటారు.'],
  in_stock: ['{n} kg left', '{n} किलो बचा है', '{n} కిలోలు ఉన్నాయి'],
  sold_out: ['Sold out', 'बिक गया', 'అయిపోయింది'],
  stop_selling: ['Stop selling this', 'इसकी बिक्री बंद करें', 'అమ్మకం ఆపండి'],
  orders: ['Orders', 'ऑर्डर', 'ఆర్డర్లు'],
  view_order: ['See the order', 'ऑर्डर देखें', 'ఆర్డర్ చూడండి'],
  delivery: ['Delivery', 'डिलीवरी', 'డెలివరీ'],
  deliver_it: ['Deliver to me', 'मुझे पहुँचाएँ', 'నాకు పంపండి'],
  pickup: ['Pick up from the farmer', 'किसान से खुद लें', 'రైతు దగ్గర తీసుకుంటాను'],
  delivery_city: ['Deliver to', 'किस शहर में', 'ఏ నగరానికి'],
  address: ['Address', 'पता', 'చిరునామా'],
  city_help: ['Pick a city from the list so buyers can choose delivery.', 'सूची से शहर चुनें, ताकि खरीदार डिलीवरी ले सकें।', 'కొనేవారు డెలివరీ ఎంచుకునేలా జాబితాలోని నగరాన్ని ఎంచుకోండి.'],
  payment: ['Payment', 'भुगतान', 'చెల్లింపు'],
  pay_upi: ['UPI', 'UPI', 'UPI'],
  pay_card: ['Card', 'कार्ड', 'కార్డ్'],
  pay_cash: ['Cash', 'नकद', 'నగదు'],
  pay_now: ['Pay now', 'अभी भुगतान करें', 'ఇప్పుడే చెల్లించండి'],
  place_order: ['Place order', 'ऑर्डर करें', 'ఆర్డర్ చేయండి'],
  no_real_money: ['No real money is taken.', 'असली पैसे नहीं लिए जाते।', 'నిజమైన డబ్బు తీసుకోబడదు.'],
  goods: ['Produce', 'उपज', 'పంట'],
  total: ['Total', 'कुल', 'మొత్తం'],
  reference: ['Payment reference', 'भुगतान संख्या', 'చెల్లింపు సంఖ్య'],
  paid: ['paid', 'भुगतान हो गया', 'చెల్లించారు'],
  not_paid: ['not paid', 'भुगतान नहीं हुआ', 'చెల్లించలేదు'],
  refunded: ['refunded', 'पैसे वापस', 'తిరిగి ఇచ్చారు'],
  pay_on_arrival: ['pay on handover', 'मिलने पर भुगतान', 'అందినప్పుడు చెల్లించాలి'],
  status_placed: ['Ordered', 'ऑर्डर हुआ', 'ఆర్డర్ చేశారు'],
  status_packed: ['Packed', 'पैक हो गया', 'ప్యాక్ చేశారు'],
  status_ready: ['Ready to pick up', 'लेने के लिए तैयार', 'తీసుకోవడానికి సిద్ధం'],
  status_sent: ['On the way', 'रास्ते में', 'దారిలో ఉంది'],
  status_delivered: ['Received', 'मिल गया', 'అందింది'],
  status_cancelled: ['Cancelled', 'रद्द', 'రద్దు చేశారు'],
  mark_as: ['Mark as: {x}', 'दर्ज करें: {x}', 'నమోదు చేయండి: {x}'],
  cancel_order: ['Cancel this order', 'ऑर्डर रद्द करें', 'ఆర్డర్ రద్దు చేయండి'],
  err_no_delivery: ['Delivery is not available from this farmer', 'इस किसान से डिलीवरी उपलब्ध नहीं है', 'ఈ రైతు నుండి డెలివరీ లేదు'],
  err_not_enough_stock: ['There is not that much left', 'इतना माल नहीं बचा है', 'అంత సరుకు లేదు'],
  err_cannot_order: ['Only the winner can order this, after the auction ends', 'नीलामी के बाद केवल विजेता ऑर्डर कर सकता है', 'వేలం ముగిశాక గెలిచినవారు మాత్రమే ఆర్డర్ చేయగలరు'],
  err_already_ordered: ['You have already ordered this', 'आप यह पहले ही ऑर्डर कर चुके हैं', 'మీరు ఇప్పటికే ఆర్డర్ చేశారు'],
  err_cannot_cancel: ['This order can no longer be cancelled', 'यह ऑर्डर अब रद्द नहीं हो सकता', 'ఈ ఆర్డర్‌ను ఇప్పుడు రద్దు చేయలేరు'],
  err_order_changed: ['This order has just changed. Check it again.', 'यह ऑर्डर अभी बदला है। फिर से देखें।', 'ఈ ఆర్డర్ ఇప్పుడే మారింది. మళ్లీ చూడండి.'],
  language: ['Language', 'भाषा', 'భాష'],
  menu: ['Menu', 'मेनू', 'మెనూ'],
  crop_wheat: ['Wheat', 'गेहूँ', 'గోధుమలు'],
  crop_rice: ['Rice', 'चावल', 'బియ్యం'],
  crop_maize: ['Maize', 'मक्का', 'మొక్కజొన్న'],
  crop_potato: ['Potato', 'आलू', 'బంగాళాదుంప'],
  crop_onion: ['Onion', 'प्याज़', 'ఉల్లిపాయ'],
  crop_tomato: ['Tomato', 'टमाटर', 'టమాటా'],
  crop_banana: ['Banana', 'केला', 'అరటి'],
  crop_mango: ['Mango', 'आम', 'మామిడి'],
  crop_grapes: ['Grapes', 'अंगूर', 'ద్రాక్ష'],
  err_invalid: ['Please check what you entered', 'कृपया भरी हुई जानकारी जाँचें', 'మీరు ఇచ్చిన వివరాలను సరిచూడండి'],
  err_login_required: ['Please log in again', 'कृपया फिर से लॉग इन करें', 'దయచేసి మళ్లీ లాగిన్ అవ్వండి'],
  err_bad_login: ['Wrong email or password', 'ईमेल या पासवर्ड गलत है', 'ఈమెయిల్ లేదా పాస్‌వర్డ్ తప్పు'],
  err_email_taken: ['This email already has an account', 'इस ईमेल से खाता पहले से है', 'ఈ ఈమెయిల్‌తో ఇప్పటికే ఖాతా ఉంది'],
  err_too_many: ['Too many tries. Wait 15 minutes.', 'बहुत बार कोशिश हुई। 15 मिनट रुकें।', 'చాలాసార్లు ప్రయత్నించారు. 15 నిమిషాలు ఆగండి.'],
  err_not_found: ['Not found', 'नहीं मिला', 'కనబడలేదు'],
  err_farmer_only: ['Only farmers can do this', 'यह केवल किसान कर सकते हैं', 'ఇది రైతులు మాత్రమే చేయగలరు'],
  err_buyer_only: ['Only buyers can do this', 'यह केवल खरीदार कर सकते हैं', 'ఇది కొనుగోలుదారులు మాత్రమే చేయగలరు'],
  err_start_in_past: ['The start time has passed', 'शुरू होने का समय बीत चुका है', 'ప్రారంభ సమయం దాటిపోయింది'],
  err_start_too_far: ['Start within the next 90 days', 'अगले 90 दिनों में शुरू करें', 'రాబోయే 90 రోజుల్లో మొదలుపెట్టండి'],
  err_harvest_in_future: ['The harvest date cannot be in the future', 'कटाई की तारीख भविष्य की नहीं हो सकती', 'కోత తేదీ భవిష్యత్తులో ఉండకూడదు'],
  err_below_baseline: ['The start price must be at least {x}', 'शुरुआती कीमत कम से कम {x} होनी चाहिए', 'ప్రారంభ ధర కనీసం {x} ఉండాలి'],
  err_bad_image: ['Use a JPEG, PNG or WebP photo', 'JPEG, PNG या WebP फ़ोटो चुनें', 'JPEG, PNG లేదా WebP ఫోటో వాడండి'],
  err_too_large: ['The photo is too large', 'फ़ोटो बहुत बड़ी है', 'ఫోటో చాలా పెద్దది'],
  err_not_started: ['This auction has not started', 'नीलामी अभी शुरू नहीं हुई', 'ఈ వేలం ఇంకా మొదలవలేదు'],
  err_ended: ['This auction has ended', 'नीलामी समाप्त हो चुकी है', 'ఈ వేలం ముగిసింది'],
  err_already_leading: ['You already have the highest bid', 'आपकी बोली पहले से सबसे ऊँची है', 'ఇప్పటికే మీ బిడ్ అత్యధికం'],
  err_bid_too_low: ['Bid at least {x}', 'कम से कम {x} की बोली लगाएँ', 'కనీసం {x} బిడ్ వేయండి'],
  err_cannot_review: ['You cannot review this sale', 'आप इस बिक्री की समीक्षा नहीं कर सकते', 'ఈ అమ్మకాన్ని మీరు సమీక్షించలేరు'],
  err_cannot_reply: ['You cannot reply to this', 'आप इसका जवाब नहीं दे सकते', 'దీనికి మీరు జవాబు ఇవ్వలేరు'],
  err_offline: ['No connection. Try again.', 'कनेक्शन नहीं है। फिर कोशिश करें।', 'కనెక్షన్ లేదు. మళ్లీ ప్రయత్నించండి.'],
  err_server: ['Something went wrong. Try again.', 'कुछ गड़बड़ हुई। फिर कोशिश करें।', 'ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.'],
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
