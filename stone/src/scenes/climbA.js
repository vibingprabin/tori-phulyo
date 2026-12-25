// one shot, weaving round him: high behind, down to the feet that drive on every beat, along his other side to the face, and up again to see the goal
import {climb} from './climbs.js';import {glide,lerp,smooth} from '../kit.js';
//        beat     camera (ahead, up, side)   looks at          lens
const L=[[14.38,[-4.6,3.4,5.6,             .7,1.1,0,          40]],[16.8,[-2.7,.05,2.0,            .5,.85,0,         43]],[18.6,[-3.0,-.35,-.6,           .6,1.0,0,         45]],
  [20.8,[.6,.75,-5.0,              .15,1.12,0,       41]],[22.4,[1.0,1.5,-5.4,             .15,1.15,0,       40]],[25.1,[-5.6,4.0,-4.6,            .8,1.7,0,         45]]];
export default climb(14.38,24.97,b=>{const c=glide(b,L);return{p:c.slice(0,3),t:c.slice(3,6),fov:c[6],roll:0};},{rig:{f:2,d:1,hand:.2,kick:.04,bank:0},sun:b=>[-6,4.6,lerp(5.2,-5.2,smooth(17.4,21,b))]});
