const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 }); // iPhone 14 Pro size
  
  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { 
    waitUntil: 'networkidle0',
    timeout: 10000 
  });
  
  console.log('Waiting 3 seconds for animations...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  console.log('Taking screenshot after animations...');
  await page.screenshot({ 
    path: path.join(__dirname, '../public/screenshot-3000.png'),
    fullPage: true
  });
  console.log('✓ Screenshot saved to public/screenshot-3000.png');
  
  // Get computed styles of key elements
  console.log('\n=== ANALYZING RENDERED STYLES ===\n');
  
  const analysis = await page.evaluate(() => {
    const results = {};
    
    // Check if elements are visible
    const header = document.querySelector('.flex.items-center.justify-between.mb-10');
    const greeting = document.querySelector('.mb-8');
    const statusCards = document.querySelector('.grid.grid-cols-2');
    const cardStack = document.querySelector('.relative.h-\\[320px\\]');
    
    results.headerVisible = header ? window.getComputedStyle(header).opacity !== '0' : false;
    results.greetingVisible = greeting ? window.getComputedStyle(greeting).opacity !== '0' : false;
    results.statusCardsVisible = statusCards ? window.getComputedStyle(statusCards).opacity !== '0' : false;
    results.cardStackVisible = cardStack ? window.getComputedStyle(cardStack).opacity !== '0' : false;
    
    // Check background color
    const body = document.body;
    results.backgroundColor = window.getComputedStyle(body).backgroundColor;
    
    // Check if brand line exists
    const brandLine = document.querySelector('.brand-line');
    results.hasBrandLine = !!brandLine;
    results.brandLineBackground = brandLine ? window.getComputedStyle(brandLine).background : null;
    
    // Check navigation
    const nav = document.querySelector('.glass-nav');
    results.hasGlassNav = !!nav;
    results.navBackground = nav ? window.getComputedStyle(nav).background : null;
    
    return results;
  });
  
  console.log('Header visible:', analysis.headerVisible);
  console.log('Greeting visible:', analysis.greetingVisible);
  console.log('Status cards visible:', analysis.statusCardsVisible);
  console.log('Card stack visible:', analysis.cardStackVisible);
  console.log('Background color:', analysis.backgroundColor);
  console.log('Has brand line:', analysis.hasBrandLine);
  console.log('Has glass nav:', analysis.hasGlassNav);
  
  // Get page title and text content
  const title = await page.title();
  const textContent = await page.evaluate(() => {
    const getText = (selector) => {
      const el = document.querySelector(selector);
      return el ? el.textContent.trim() : 'NOT FOUND';
    };
    return {
      logo: getText('h1'),
      greeting: getText('.mb-8 p'),
      username: getText('.mb-8 h2'),
    };
  });
  
  console.log('\n=== TEXT CONTENT ===\n');
  console.log('Page title:', title);
  console.log('Logo:', textContent.logo);
  console.log('Greeting:', textContent.greeting);
  console.log('Username:', textContent.username);
  
  console.log('\n=== VISUAL STATE SUMMARY ===\n');
  if (analysis.headerVisible && analysis.greetingVisible && analysis.statusCardsVisible) {
    console.log('✓ Page is FULLY VISIBLE - animations completed successfully');
  } else {
    console.log('⚠ Some elements may still be invisible');
    console.log('  This could be due to animation timing or JavaScript errors');
  }
  
  await browser.close();
  console.log('\n✓ Screenshots saved. Check public/screenshot-initial.png and public/screenshot-final.png');
})();
