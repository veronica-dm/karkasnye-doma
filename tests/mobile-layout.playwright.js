// Run with Playwright's browser_run_code tool on a local Atlas preview tab.
async page => {
 const base = new URL(page.url()).origin;
 const check = (condition, message) => { if (!condition) throw new Error(message); };
 for (const width of [375, 1280]) {
  await page.setViewportSize({width, height:850});
  await page.goto(base, {waitUntil:'domcontentloaded'});
  const close = page.locator('.cookie-close');
  if (await close.isVisible()) await close.click();
  const cards = page.locator('.spec-list > div:visible');
  if (width === 375) {
   for (const [label, number] of [['Предыдущая карточка',4], ['Следующая карточка',1]]) {
    await page.getByRole('button',{name:label}).press('Enter');
    await page.waitForFunction(n => document.querySelector('.spec-caption').textContent.startsWith(n+' /'), number);
    check(await cards.count() === 1, 'Expected one mobile specification card');
    check(await page.locator('.spec-list > div').nth(number-1).isVisible(), 'Wrong specification card');
   }
   const borders = await page.evaluate(() => [
    ['.about-intro h2 + div','borderTopWidth'], ['.faq > div + div','borderTopWidth'],
    ['.build-stack article + article','borderTopWidth'], ['.company-figures','borderBottomWidth'],
    ['.company-figures dl > div:last-child','borderBottomWidth']
   ].map(([selector,property]) => getComputedStyle(document.querySelector(selector))[property]));
   check(borders.join() === '0px,0px,0px,0px,1px', 'Unexpected mobile dividers '+borders);
  } else {
   check(await cards.count() === 4 && !await page.locator('.spec-arrows').isVisible(), 'Desktop specification layout');
  }
  await page.locator('a[href="/raschet/?topic=choose"]:visible').first().click();
  const progress = page.locator('#quiz-progress');
  const choice = page.locator('#quiz fieldset:visible .quiz-choice input').first();
  await choice.click();
  await page.locator('[data-back]').click();
  for (const step of [2,3,4]) {
   await choice.press('Space');
   check((await progress.textContent()).includes('Шаг '+step), 'Quiz did not advance to '+step);
  }
  await page.locator('#quiz .channel-picker summary').click();
  await page.locator('#quiz .channel-picker label').filter({hasText:'Telegram'}).click();
  check(await page.locator('#quiz [name=messengerContact]').isVisible(), 'Contact selection must stay on the contact step');
 }
 for (const width of [320,375,430,750]) {
  await page.setViewportSize({width,height:800});
  await page.goto(base+'/proekty/?floors=2',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready);
  const fits = await page.evaluate(()=>{
   const range=document.createRange();
   range.selectNodeContents(document.querySelector('.catalogue h1'));
   const count=document.querySelector('.result-count');
   return range.getClientRects().length===1 && range.getBoundingClientRect().right<=count.getBoundingClientRect().left && count.textContent==='Найдено: 3';
  });
  check(fits, 'Catalogue title or filtered count at '+width);
 }
 return 'Mobile and desktop interaction checks passed';
}
