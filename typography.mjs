// Keep Russian function words attached to the word they introduce.
const shortWords = /(?<![\p{L}\p{N}-])(а|и|но|да|или|либо|что|как|чтобы|если|хотя|когда|пока|чем|зато|ведь|а также|в|во|к|ко|с|со|у|о|об|обо|на|по|от|ото|до|за|из|изо|из-за|из-под|без|безо|для|под|подо|над|надо|при|про|перед|передо|между|через|после|кроме|около|вместо|внутри|вдоль|вне|не|ни) +/giu;

export function bindWords(text) {
  return text.replace(shortWords, '$1\u00a0');
}
