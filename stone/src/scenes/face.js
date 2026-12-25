import {close} from './hands.js';import {smooth,lerp,key} from '../kit.js';
export default close(50.2,54.0,(b,e,y)=>({p:[-1.10-.08*e,y+.86,11.0-.22*e],t:[-1.66,y+.84,8.98],fov:25}),(b,e)=>({palms:1,head:key(b,[[50,.42],[50.4,.34],[52.4,.30],[53.4,-.10],[54,-.16]]),sad:1,close:key(b,[[50,.15],[50.45,.95],[52.2,.95],[52.7,0,'o'],[54,0]]),mouth:.5,turn:.05}),{lens:.010});
