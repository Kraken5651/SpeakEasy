export const LANGUAGES = [
  { code: 'ES', name: 'Spanish', flag: '🇪🇸' },
  { code: 'FR', name: 'French', flag: '🇫🇷' },
  { code: 'JP', name: 'Japanese', flag: '🇯🇵' },
  { code: 'IT', name: 'Italian', flag: '🇮🇹' },
  { code: 'CN', name: 'Mandarin', flag: '🇨🇳' },
  { code: 'IN', name: 'Hindi', flag: '🇮🇳' },
  { code: 'DE', name: 'German', flag: '🇩🇪' },
  { code: 'PT', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'AR', name: 'Arabic', flag: '🇸🇦' },
];

export const LANGUAGE_PHRASES = {
  ES: {
    sarcasm: '"Saying \'gracias\' like \'grass-ee-us\'? Bold reinvention of the Spanish language. Incorrect, but bold."',
    phrases: [
      { native: '¡Buenos días!', romanized: 'bweh-nos dee-ahs', meaning: 'Good morning!', commonMistake: 'Saying "boo-enos" — the U is silent after B in this context', culturalTip: 'In Spain, you greet EVERYONE. The baker, the mailman, random strangers. It\'s mandatory.' },
      { native: '¿Cómo estás?', romanized: 'koh-moh ehs-tahs', meaning: 'How are you?', commonMistake: 'Forgetting the stress on the last syllable of "estás"', culturalTip: 'The response is almost always "bien" even if the person is clearly not bien.' },
      { native: 'Muchas gracias', romanized: 'moo-chahs grah-see-ahs', meaning: 'Thank you very much', commonMistake: 'The "ci" in gracias is a soft "see" not "see-us"', culturalTip: 'Adding "muchas" shows genuine appreciation, not just politeness.' },
    ],
  },
  FR: {
    sarcasm: '"Saying \'merci\' like \'mercy\' — you\'re not in a courtroom, mon ami."',
    phrases: [
      { native: 'Bonjour', romanized: 'bohn-zhoor', meaning: 'Good day / Hello', commonMistake: 'Pronouncing the N — it\'s nasal, not "bon-joor"', culturalTip: 'Not saying "bonjour" when entering a shop in France is basically a crime.' },
      { native: 'S\'il vous plaît', romanized: 'seel voo pleh', meaning: 'Please', commonMistake: 'The "aît" is just "eh" not "play"', culturalTip: 'French politeness is non-negotiable. This phrase is your survival kit.' },
      { native: 'Je ne comprends pas', romanized: 'zhuh nuh kohm-prahn pah', meaning: 'I don\'t understand', commonMistake: 'The "en" in "comprends" is nasal — don\'t pronounce the N', culturalTip: 'You\'ll use this phrase a lot. The French appreciate the attempt.' },
    ],
  },
  JP: {
    sarcasm: '"Pronouncing \'arigatou\' as \'airy-gah-too\' — my ancestors felt that."',
    phrases: [
      { native: 'ありがとうございます', romanized: 'ah-ree-gah-toh goh-zah-ee-mahs', meaning: 'Thank you very much (formal)', commonMistake: 'The R in Japanese is between R and L — it\'s a light tongue tap', culturalTip: 'Always use the full form with strangers. Shortening to "arigatou" is casual.' },
      { native: 'すみません', romanized: 'soo-mee-mah-sehn', meaning: 'Excuse me / Sorry', commonMistake: 'Each syllable gets equal weight — no stressed syllables', culturalTip: 'This is the Swiss Army knife of Japanese. Works for apologies, getting attention, and gratitude.' },
      { native: 'おはようございます', romanized: 'oh-hah-yoh goh-zah-ee-mahs', meaning: 'Good morning (formal)', commonMistake: 'Don\'t drag out the "oh" — keep it crisp', culturalTip: 'Japanese greetings are time-specific. Using the wrong one is noticeable.' },
    ],
  },
  IT: {
    sarcasm: '"Saying \'bruschetta\' with a SH sound? Mamma mia, it\'s BROOS-KET-TAH. The CH is a K!"',
    phrases: [
      { native: 'Buongiorno', romanized: 'bwon-jor-no', meaning: 'Good day', commonMistake: 'The GI makes a "J" sound, not "GEE"', culturalTip: 'Italians use this until about 5pm, then it\'s "buonasera."' },
      { native: 'Per favore', romanized: 'pair fah-voh-reh', meaning: 'Please', commonMistake: 'Rolling the R too aggressively — a light tap is fine', culturalTip: 'Hand gestures are mandatory accompaniment in Italian. It\'s not optional.' },
      { native: 'Mi scusi', romanized: 'mee skoo-zee', meaning: 'Excuse me (formal)', commonMistake: 'The SC before U is "SK" not "SH"', culturalTip: 'Use this when you need to get past someone on a crowded Roman street. Which is always.' },
    ],
  },
  CN: {
    sarcasm: '"Mandarin has four tones. You used... zero of them. Impressive in its own way."',
    phrases: [
      { native: '你好', romanized: 'nǐ hǎo', meaning: 'Hello', commonMistake: 'Both syllables are falling-rising (3rd tone). Most beginners flatten them.', culturalTip: 'This is actually quite formal. Friends use "嗨" (hai) more casually.' },
      { native: '谢谢', romanized: 'xiè xie', meaning: 'Thank you', commonMistake: 'The X sound doesn\'t exist in English — it\'s between SH and S', culturalTip: 'In Chinese culture, you might refuse a compliment with "没有没有" (méiyǒu méiyǒu) — not at all.' },
      { native: '对不起', romanized: 'duì bu qǐ', meaning: 'Sorry', commonMistake: 'The Q sound is like "CH" but with your tongue flat', culturalTip: 'Chinese people prefer to avoid confrontation, so this phrase carries weight.' },
    ],
  },
  IN: {
    sarcasm: '"Pronouncing \'namaste\' with the emphasis on \'stay\' — you\'re not asking anyone to remain."',
    phrases: [
      { native: 'नमस्ते', romanized: 'nuh-mus-tay', meaning: 'Hello / Respectful greeting', commonMistake: 'The stress is on "mus" not on "tay"', culturalTip: 'Always accompanied by pressing palms together. It literally means "I bow to the divine in you."' },
      { native: 'धन्यवाद', romanized: 'dhun-yuh-vaad', meaning: 'Thank you', commonMistake: 'The DH is aspirated — a puff of air with the D', culturalTip: 'In casual Hindi, people often just say "shukriya" (from Urdu) instead.' },
      { native: 'कैसे हो?', romanized: 'kai-say ho', meaning: 'How are you?', commonMistake: 'The "ai" diphthong is like "eye" not "ay"', culturalTip: 'Hindi has formal/informal "you" — "aap kaise hain" is formal, "tum kaise ho" is informal.' },
    ],
  },
  DE: {
    sarcasm: '"German pronunciation: where every word sounds like you\'re clearing your throat with authority."',
    phrases: [
      { native: 'Guten Tag', romanized: 'goo-ten tahg', meaning: 'Good day', commonMistake: 'The G at the end of "Tag" is soft, almost like a K', culturalTip: 'Germans are precise about time greetings. Morning, day, and evening have different ones.' },
      { native: 'Entschuldigung', romanized: 'ent-shool-dee-goong', meaning: 'Excuse me / Sorry', commonMistake: 'The SCH is always "SH" in German, never "SK"', culturalTip: 'Germans value directness. This word is used genuinely, not as a social filler.' },
      { native: 'Ich spreche kein Deutsch', romanized: 'ikh shpreh-khuh kine doytsh', meaning: 'I don\'t speak German', commonMistake: 'The CH after I is a soft palatal fricative, not "SH"', culturalTip: 'Saying this in perfect German pronunciation is a delicious irony. Lean into it.' },
    ],
  },
  PT: {
    sarcasm: '"Portuguese — where the nasal vowels will make your sinuses question their purpose."',
    phrases: [
      { native: 'Bom dia', romanized: 'bom jee-ah', meaning: 'Good morning', commonMistake: 'In Brazilian Portuguese, the D before I sounds like "J"', culturalTip: 'Brazilians are incredibly warm greeters. Expect hugs and cheek kisses even from new acquaintances.' },
      { native: 'Obrigado/Obrigada', romanized: 'oh-bree-gah-doo/dah', meaning: 'Thank you (m/f)', commonMistake: 'Men say "obrigado," women say "obrigada" — it\'s gendered', culturalTip: 'The ending changes based on the speaker\'s gender, not the listener\'s.' },
      { native: 'Com licença', romanized: 'kohm lee-sehn-sah', meaning: 'Excuse me', commonMistake: 'The nasal "ç" is like an S, and "en" is nasal', culturalTip: 'Essential for navigating Brazilian crowds. Use liberally.' },
    ],
  },
  AR: {
    sarcasm: '"Arabic has sounds English speakers didn\'t know their throat could make. Let\'s discover them together."',
    phrases: [
      { native: 'مرحبا', romanized: 'mar-ha-ba', meaning: 'Hello', commonMistake: 'The H is a deep, breathy H — not a regular English H', culturalTip: 'Arabic greetings are elaborate. "Marhaba" is the casual version of a much longer exchange.' },
      { native: 'شكراً', romanized: 'shuk-ran', meaning: 'Thank you', commonMistake: 'The R is rolled/trilled, not the English R', culturalTip: 'Expect the response "afwan" (you\'re welcome) or "la shukran ala wajib" (no thanks needed for duty).' },
      { native: 'السلام عليكم', romanized: 'as-sa-laa-mu a-lay-kum', meaning: 'Peace be upon you', commonMistake: 'The "ayn" in "alay" is a deep guttural sound unique to Arabic', culturalTip: 'This is used across the Muslim world regardless of language. The response is "wa alaykum assalam."' },
    ],
  },
};
