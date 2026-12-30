import {airborne,rail} from './register.js';

const changes=[0,240,480,720,960,1080,1200,1440];
const names='Леклер Руднев Моро Корнеева Бёрд Вальтер Фишер Кюрио Дюваль Ветрова Рид Мороз Бек Волков Грант Фокс Сато Эванс Седых Риве Кларк Лапшин Розан Дюмон'.split(' ');
export const clock=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export function watchAt(seconds){
  const n=480+Math.floor(seconds*2),day=Math.floor(n/1440),m=n%1440;
  let i=0;
  while(m>=changes[i+1])i++;
  const end=changes[i+1];
  return {day:day+1,m,start:changes[i],end,team:(day+i)%2,relief:end-m<=15,
    rest:end-m<=15?'приём постов':m-changes[i]<30?'камбуз':m<360||m>=1200?'сон':'отдых'};
}
export function roster(a,d){
  const seed=Array.from(a.id).reduce((n,c)=>n*31+c.charCodeAt(0),0)%names.length;
  const team=a.sortie??d.team;
  const person=(n,t=team)=>names[(seed+n*5+t*3)%names.length];
  const short=airborne(a.id)&&a.len<14;
  const duties=short?['Пилот']:airborne(a.id)?['Командир','Бортмеханик','Радист']:
    rail(a.id)?['Старший','Механик']:['Вахтенный','Механик',a.id==='hospital'?'Врач':'Связь'];
  return {team,line:duties.map((role,i)=>role+' — '+person(i)).join(' · '),next:person(0,1-team)};
}
export function orders(a,h,d){
  const sector=Math.round(a.throttle<0?a.throttle*5:a.throttle*3);
  if(a.sector!==sector){
    a.sector=sector;
    a.answerIn=sector===0?.35:d.relief?1.7:.9;
  }
  if(a.answer!==sector){
    a.answerIn-=h;
    if(a.answerIn< -1e-8)a.answer=sector;
  }
  // Manual engine-room orders await the bell. Automatic governors
  // continuously modulate the drive within the ordered range.
  return a.manual&&a.answer!==sector?a.accepted:(a.accepted=a.throttle);
}
