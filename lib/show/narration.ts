import type { PerformanceId } from './performances';

export type Language = 'en' | 'hi';
type Pair = Record<Language, string>;

// The beat times live in performances.ts. Only audience-facing lines go here.
export const narration: Record<PerformanceId, Pair[]> = {
  ghoomar: [
    { en: 'The first beat rings out. Rani gathers her skirt and begins to turn.', hi: 'ढोल की पहली थाप पर रानी ने घाघरा सँभाला, और शुरू हुआ घूमर!' },
    { en: 'Watch the edge of her skirt open like a flower as Raja keeps time.', hi: 'देखो, राजा की ताल पर रानी का घाघरा फूल सा खिल गया।' },
    { en: 'One last bow. A round of applause!', hi: 'अंत में प्रणाम। ज़ोरदार तालियाँ!' },
  ],
  greeting: [
    { en: 'From the palace gates, Raja and Rani step forward to meet you.', hi: 'देखिए, महल से राजा और रानी आ रहे हैं।' },
    { en: 'Khamma ghani! Welcome to our little theatre in Rajasthan.', hi: 'खम्मा घणी! हमारी कठपुतली की दुनिया में आपका स्वागत है।' },
  ],
  jewel: [
    { en: 'Rani looked down. The jewel on her necklace was gone!', hi: 'अरे! हार से नीलम कहाँ गायब हो गया?' },
    { en: 'Raja searched the sand. A tiny blue spark glittered near his feet.', hi: 'राजा ने रेत में ढूँढा। तभी उनके पैरों के पास कुछ नीला चमका।' },
    { en: 'There it was! Raja leapt up with the jewel in his hand.', hi: 'नीलम मिल गया! राजा खुशी से उछल पड़े।' },
    { en: 'He bowed and gave it back. Rani spun with delight.', hi: 'राजा ने झुककर नीलम लौटा दिया। रानी खुशी से झूम उठीं।' },
    { en: 'The jewel shone again. A helping hand was the greater treasure.', hi: 'नीलम फिर चमका। पर असली खज़ाना तो एक-दूसरे का साथ था।' },
  ],
};
export const hindiSteps = [
  'दोनों हथेलियाँ कैमरे की तरफ़ करके उठाओ।',
  'हथेलियाँ पहले दाएँ-बाएँ, फिर ऊपर-नीचे ले जाओ।',
  'अंगूठा हथेली में मोड़ो, फिर खोलो। दो बार करके देखो।',
  'तर्जनी और छोटी उँगली को एक-एक करके मोड़ो और खोलो।',
  'बीच की उँगली मोड़कर थोड़ा रुको। देखो, कठपुतली झुक रही है।',
  'अनामिका मोड़ो और फिर खोलो। घाघरे का घेरा देखो।',
  'अब खुली हथेली हिलाकर सबको नमस्ते करो।',
];

export const welcome = {
  hi: 'खम्मा घणी! आइए, राजा और रानी के संग कठपुतलियों की दुनिया में चलें।',
  en: 'Khamma ghani! Choose a performance or move across the stage to guide the puppets.',
};

export const hindiTitles = {
  ghoomar: 'घूमर की ताल',
  greeting: 'खम्मा घणी',
  jewel: 'रानी का खोया नीलम',
};

type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'voiceURI'>;

// Keep online voices opt-in. Some browsers publish hi_IN only after voiceschanged.
export function voicesFor<T extends Voice>(voices: T[], language: Language) {
  const locale = (v: T) => v.lang.replaceAll('_', '-').toLowerCase();
  const priority = (v: T) => (v.localService ? 2 : 0) + Number(locale(v) === language + '-in');
  return voices.filter(v => locale(v).split('-')[0] === language)
    .sort((a, b) => priority(b) - priority(a));
}

export function hindiClip(show: PerformanceId | null, beat: number, step: number | null) {
  const key = show ? show + '-' + (beat + 1) : step !== null ? 'lesson-' + (step + 1) : 'welcome';
  return '/hi/' + key + '.mp3';
}
