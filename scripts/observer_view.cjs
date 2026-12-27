// Follow the same compact navigation as the player, including the view picker.
module.exports=async function observerView(page,id,world=false){
 const key='[data-view="'+id+'"]';
 const local=page.locator('#observer .watch '+key).first();
 if(!world&&await local.count()){
   if(!await local.isVisible())await page.locator('#angles').click();
   await local.click();return;
 }
 const stop=page.locator('#observer nav '+key);
 if(!await page.locator('#destinations').isVisible())await page.locator('#places').click();
 if(!await stop.isVisible()){
   const topic=await stop.evaluate(e=>e.closest('[data-shelf]').dataset.shelf);
   await page.locator('#destinations [data-topic="'+topic+'"]').click();
 }
 await stop.click();
};
