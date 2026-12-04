import {calculateSand,defaultSandOptions} from '../lib/sand';
import type {SandExample} from './sand';
type ReferenceCase=Pick<SandExample,'input'|'options'>;
function reference(example:ReferenceCase){return{example,answer:calculateSand(example.input,example.options)};}
// Illustrative scenarios, never a table of universal sand densities or depths.
export const sandDensityReference=[80,100,120].map(density=>({density,...reference({input:{mode:'volume',volume:1,unit:'yd3'},options:{...defaultSandOptions,density,densityUnit:'lb-ft3'}})}));
export const sandCoverageReference=[1,2,3,4,6].map(depth=>({depth,
 volume:reference({input:{mode:'coverage',stock:{kind:'volume',amount:1,unit:'yd3'},depth,depthUnit:'inch'},options:{...defaultSandOptions}}),
 weight:reference({input:{mode:'coverage',stock:{kind:'weight',amount:1,unit:'short-ton'},depth,depthUnit:'inch'},options:{...defaultSandOptions,density:100,densityUnit:'lb-ft3'}}),
}));
