import {field} from './fields.js';import {gh} from '../field.js';import {path,stand} from '../act.js';import {smooth,lerp,key,glide} from '../kit.js';
const P=path(gh,[1.5,0],Math.PI);
// from his shoulder up over the plain, then down in one slow curve between the stones
const FL=[[54,[2.6,1.8,2.7, 1.5,1.5,-1.4, 36]],[57,[2.4,7.5,9.5, 1.2,.2,-12, 46]],[59.8,[8.0,9.6,1.5, -.5,0,-15, 49]],[63.2,[10.5,4.6,-9.5, -3.5,.2,-20, 47]],[66.6,[3.5,2.5,-17.5, -9.5,.7,-31, 46]]];
export default field(54.0,66.4,b=>{const c=glide(b,FL);return{p:c.slice(0,3),t:c.slice(3,6),fov:c[6]};},(b,e,S,{man,st,t})=>{stand(man,P,0,{t,ash:.55,sad:.8,slump:.35,arms:.1,turn:.25*Math.sin(b*.5),off:.0});st.set(t);S.shadow=lerp(6,46,smooth(54,58,b));S.shadowAt=[2,0,lerp(-1,-18,smooth(54,58,b))];S.lens=.015+.03*e;});
