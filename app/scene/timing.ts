/*
 * The rhythm of the live screen, in milliseconds after the last letter.
 * Change it here to make the screen more eager or more patient. A space or a comma ends a word,
 * so after them the rules are asked at once.
 */

/** The rules are asked, and the screen changes if they are sure. */
export const QUICK_PAUSE = 300;

/** The phrase counts as finished: the model may be asked, and remarks may be shown. */
export const LONG_PAUSE = 700;
