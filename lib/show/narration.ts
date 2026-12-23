import type { PerformanceId } from './performances';

export type Language = 'en' | 'hi';
type Pair = Record<Language, string>;

// The beat times live in performances.ts. Only audience-facing lines go here.
export const narration: Record<PerformanceId, Pair[]> = {
  ghoomar: [
    { en: 'The first beat rings out. Rani gathers her skirt and begins to turn.', hi: 'ढोल की पहली थाप पड़ी। रानी ने घाघरा सँभाला और घूमर शुरू हुआ।' },
    { en: 'Watch the edge of her skirt open like a flower as Raja keeps time.', hi: 'देखो, राजा की ताल पर रानी का घाघरा फूल सा खिल गया।' },
    { en: 'One last bow. A round of applause!', hi: 'अंत में प्रणाम। ज़ोरदार तालियाँ!' },
  ],
  greeting: [
    { en: 'From the palace gates, Raja and Rani step forward to meet you.', hi: 'महल के झरोखे से राजा और रानी आपके स्वागत के लिए आए हैं।' },
    { en: 'Khamma ghani! Welcome to our little theatre in Rajasthan.', hi: 'खम्मा घणी! राजस्थान की इस छोटी सी रंगशाला में आपका स्वागत है।' },
  ],
  jewel: [
    { en: 'Rani looked down. The jewel on her necklace was gone!', hi: 'रानी ने गले पर हाथ रखा। अरे, हार का मणि कहाँ गया?' },
    { en: 'Raja searched the sand. A tiny blue spark glittered near his feet.', hi: 'राजा रेत में खोजने लगे। तभी उनके पैरों के पास नीली सी चमक दिखी।' },
    { en: 'There it was! Raja leapt up with the jewel in his hand.', hi: 'मणि मिल गया! राजा खुशी से उछल पड़े।' },
    { en: 'He bowed and gave it back. Rani spun with delight.', hi: 'राजा ने झुककर मणि लौटा दिया। रानी खुशी से घूम उठीं।' },
    { en: 'The jewel shone again. A helping hand was the greater treasure.', hi: 'मणि फिर चमका। पर असली खज़ाना तो एक दूसरे का साथ था।' },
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
