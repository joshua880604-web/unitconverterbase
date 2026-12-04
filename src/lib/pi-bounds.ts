import {fraction} from './decimal-fraction';
// Strict decimal bounds keep circular bag ceilings independent of rounded Math.PI.
const digits='141592653589793238462643383279502884197169399375105820974944';
const scale=10n**BigInt(digits.length);
export const piLower=fraction(BigInt('3'+digits),scale);
export const piUpper=fraction(BigInt('3'+digits)+1n,scale);
