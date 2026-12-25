#!/bin/bash
# the pictures that live inside other pictures: her eye, the last drop, the three memories. Run again whenever those scenes change
f(){ node -e "const S=[[0,20.05],[44.472,89.84],[116.126,156.97],[166.32,183.8]];let s=0,o=+process.argv[1];for(const[a,b]of S){if(o<b){console.log((s+Math.max(0,o-a)).toFixed(4));break;}s+=b-a;}" $1; }
one(){ node render.mjs out/_pic only=$1 beats=$(f $2) w=$4 h=$5 n=${6:-8} | tail -1; cp out/_pic/0000.jpg dew/$3.jpg; }
one wait 82.351 eye 1080 1920 12; one finale 166.321 drop 1080 1920 12; one pond 51.6 0 540 960; one veil 63.6 1 540 960; one veil 71.0 2 540 960
