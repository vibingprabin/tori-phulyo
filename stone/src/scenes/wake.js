import {seat} from './chairs.js';import {glide} from '../kit.js';
// his face breaks out of the stone; then we glide out and see whose hand it is
const L=[[135.3,[.42,1.42,2.15,-.04,1.33,.05,28]],[136.7,[.62,1.42,2.15,-.10,1.32,.08,29]],[138.4,[1.35,1.62,4.3,-.50,1.16,.45,37]],[139.6,[1.45,1.64,4.5,-.52,1.16,.45,37]]];
export default seat(135.3,139.3,b=>{const c=glide(b,L);return{p:c.slice(0,3),t:c.slice(3,6),fov:c[6]};},{lens:.012,shadow:2.6,near:5});
