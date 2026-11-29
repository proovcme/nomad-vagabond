import production from './content/passage.js';
import {openingFrame} from './content/cinematic.js';
import { RADIO_CUES } from './levels/passageRadio.js';
export const PROLOGUE_DURATION=production.shots.reduce((sum,shot)=>sum+shot.seconds,0);

export class Prologue {
  constructor(camera, ship, base, passage=null, onRadio=null) {
    this.camera = camera;
    this.ship = ship;
    this.base = base;
    this.passage=passage;
    this.onRadio=onRadio;
    this.lastShot=null;
    this.overlay = document.getElementById('prologue');
    this.title = document.getElementById('prologue-title');
    this.subtitle = document.getElementById('prologue-subtitle');
  }

  static showLoading(message) {
    const overlay = document.getElementById('prologue');
    overlay.hidden = false;
    overlay.classList.add('loading');
    document.getElementById('prologue-title').textContent = 'БРОДЯГА';
    document.getElementById('prologue-subtitle').textContent = message;
    document.getElementById('prologue-skip').hidden = true;
  }

  frame(time) {
    this.overlay.hidden = false;
    this.overlay.classList.remove('loading');
    document.getElementById('prologue-skip').hidden = false;
    const shot=openingFrame(this.camera,this.ship.group,this.passage?.escort || this.base.group,time,production.shots);
    if (shot === this.lastShot) return;
    this.title.textContent=shot.title;
    const cue=shot.radio && RADIO_CUES[shot.radio];
    this.subtitle.textContent=cue?.text || shot.subtitle;
    if(this.passage && cue)this.onRadio?.(shot.radio);
    this.lastShot=shot;
  }

  hide() {
    this.overlay.hidden = true;
    this.overlay.classList.remove('loading');
  }
}
