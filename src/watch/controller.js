import {drawingBook} from './drawings.js';
import {driverPanel} from '../rail/drivePanel.js';
import {networkViews} from '../rail/network.js';
import {sheets} from '../sim/core.js';

// Adapter between paper destinations and the observer camera. No rendering
// or transport simulation belongs in this translation.
export function watchController({host,board,network,region,radio,current,select,speed,exit,prepare,openGrid,horn}){
  const drawings=drawingBook(host,board,network,(key,district,rail,journal)=>{
    if(key.startsWith('tune-')){radio.tune(Number(key.slice(5)));return}
    if(key.startsWith('magneto-')){network.command('signalbox','pick'+key.at(-1));key='magneto'}
    if(driver.active){
      if(key==='driver')return;
      driver.release();
    }
    if(!rail)board.command('pick-'+district);
    if(key==='powerDesk'||(current()==='serviceBox'&&key==='waterworks'))board.low.address('pump/'+district);
    if(key==='pumpBox'){board.low.address('pump/'+district);select('serviceBox');return}
    if(key==='board'){select('generation');openGrid();return}
    if(/^(orders|sectors|delivery|millCab|flak|bastion|gunSeat)-[0-5]$/.test(key)){
      region.command('pick-'+key.at(-1));key=key.split('-')[0];
    }
    if(/^(ride|rapid|fort|train|wire|balance)-/.test(key)){
      key=network.command('railnet',key);
      if(journal&&['goods','express'].includes(key))key+='cab';
    }
    select(key);
  });
  const plans=forced=>{
    prepare();
    const selected=current();
    if(radio.open)radio.toggle();
    const view=['magneto','linesman'].includes(selected)?'phone':networkViews.includes(selected)?selected.startsWith('fort')?'fort':'rail':region.has(selected)||selected;
    drawings.open(view,forced,region.report().i);
  };
  const driver=driverPanel(host,network,{select,speed,exit,plans,horn});
  function launch(sheet){
    if(sheet==='1'||sheet==='leclerc'||sheets.includes(sheet))plans(sheet);
  }
  function update(elapsed){
    if(elapsed)driver.step();
    drawings.tick();
    if(drawings.active)drawings.draw();
  }
  return {drawings,plans,driver,launch,update};
}
