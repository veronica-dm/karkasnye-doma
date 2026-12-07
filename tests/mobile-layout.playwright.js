// Run with Playwright's browser_run_code tool on a local Atlas preview tab.
async page => {
 const base = new URL(page.url()).origin + await page.locator('meta[name=pages-base]').evaluateAll(nodes => nodes[0]?.content || '');
 const check = (condition, message) => { if (!condition) throw new Error(message); };
 for (const width of [375, 1280]) {
  await page.setViewportSize({width, height:850});
  await page.goto(base+'/', {waitUntil:'domcontentloaded'});
  const close = page.locator('.cookie-close');
  if (await close.isVisible()) await close.click();
  const cards = page.locator('.spec-list > div:visible');
  if (width === 375) {
   for (const [label, number] of [['Предыдущая карточка',4], ['Следующая карточка',1]]) {
    await page.getByRole('button',{name:label}).click();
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
  const visibleReviews = page.locator('.review-cards figure:visible');
  check(await visibleReviews.count() === (width === 375 ? 1 : 2), 'Unexpected review count');
  const firstAuthor = await visibleReviews.first().locator('figcaption').textContent();
  if (width === 375) {
   const swipe = (dx,dy) => page.locator('.review-cards').evaluate((surface,[dx,dy])=>{
    const point = (x,y) => new Touch({identifier:1,target:surface,clientX:x,clientY:y});
    surface.dispatchEvent(new TouchEvent('touchstart',{touches:[point(180,160)]}));
    surface.dispatchEvent(new TouchEvent('touchend',{changedTouches:[point(180+dx,160+dy)]}));
   },[dx,dy]);
   await swipe(5,-110);
   check(await visibleReviews.first().locator('figcaption').textContent() === firstAuthor, 'Vertical motion changed the review');
   await swipe(-100,8);
   check(await visibleReviews.first().locator('figcaption').textContent() !== firstAuthor, 'Review failed to advance by swipe');
   await swipe(100,-8);
   check(await visibleReviews.first().locator('figcaption').textContent() === firstAuthor, 'Review failed to go back by swipe');
  }
  await page.getByRole('button',{name:'Следующий отзыв'}).press('Enter');
  check(await visibleReviews.first().locator('figcaption').textContent() !== firstAuthor, 'Review failed to advance');
  await page.getByRole('button',{name:'Предыдущий отзыв'}).click();
  check(await visibleReviews.first().locator('figcaption').textContent() === firstAuthor, 'Review failed to go back');
  const title = await page.locator('.faq h2').boundingBox();
  const question = page.locator('.faq summary').first();
  check((await question.boundingBox()).y >= title.y + title.height, 'FAQ should follow its heading');
  await question.press('Enter');
  check(await page.locator('.faq details').first().getAttribute('open') !== null, 'FAQ keyboard interaction');
  await page.locator('a[href$="/raschet/?topic=choose"]:visible').first().click();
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
 await page.evaluate(()=>document.fonts.ready);
 for (const width of [751,900,901,1024,1151,1280,1439,1440,1920,2560]) {
  await page.setViewportSize({width,height:850});
  const titleLines = await page.locator('.build-stack article:nth-child(3) h3').evaluate(node=>{
   const range=document.createRange(); range.selectNodeContents(node);
   return range.getClientRects().length;
  });
  check(titleLines <= 2, 'Contract heading exceeds two lines at '+width);
  const widths = await page.locator('.build-stack article p').evaluateAll(nodes => nodes.map(node=>node.getBoundingClientRect().width));
  check(widths.length > 1 && widths.every(width=>Math.abs(width-widths[0])<1), 'Stage descriptions must share a column width');
  const long = await page.locator('.landing .advantages p').evaluateAll(nodes => nodes.filter(node=>{
   const range=document.createRange(); range.selectNodeContents(node);
   const lines=range.getClientRects().length;
   return lines !== 2;
  }).map(node=>node.textContent));
  check(!long.length, 'Unexpected line count at '+width+': '+long.join(', '));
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
