// Follow the same toolbar as a player, including the close button on a sheet.
module.exports=async function worldTool(page,selector){
  if(await page.locator('#closeSheet').isVisible()){
    const current=await page.locator('#newsPanel').isVisible()?'#obsPaper':
      await page.locator('#weatherPanel').isVisible()?'#obsWeather':
      await page.locator('#obsLedger.show-board').isVisible()?'#obsPower':'#obsBook';
    await page.click('#closeSheet');
    if(current===selector)return;
  }
  if(!await page.locator(selector).isVisible())await page.click('#moreTools');
  await page.click(selector);
};
