import { chromium } from 'playwright';
import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import http from 'node:http';
import fs from 'node:fs';
// Fix: serve the site over http instead of file://, so axe-core can read stylesheets without CORS errors.
const TYPES={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const [task, folder] = process.argv.slice(2);
const root = path.resolve(process.argv[3]);
const server = http.createServer((req,res)=>{
  const rel = decodeURIComponent(new URL(req.url,'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  // Browsers ask for /favicon.ico on http pages; the file:// original never did, so don't count it.
  if (rel === 'favicon.ico') { res.writeHead(204); return res.end(); }
  const file = path.resolve(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200,{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}); fs.createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(1500);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const go = () => page.goto(url);
const button = name => page.getByRole('button', { name, exact: true });
const field = name => page.getByLabel(name, { exact: true });
const click = name => button(name).click({timeout:1500});
const fill = (name, value) => field(name).fill(value, {timeout:1500});
const id = name => page.locator('#'+name);
const visibleText = async text => expect(page.getByText(text,{exact:false}).first()).toBeVisible({timeout:1500});
const headings = ['Theme Studio','Quantity Counter','FAQ','Temperature Converter','Contact Studio','Product Catalog','Budget Planner','Appointment Booking','Portfolio Home','Task Workspace'];
const index = Number(task.slice(0,2))-1;
const checks = [];
const test = async (name, fn) => {
  try { await go(); await expect(page.getByRole('heading',{name:headings[index],exact:true})).toBeVisible({timeout:1200}); await fn(); checks.push({name,pass:true}); }
  catch(e) { checks.push({name,pass:false,error:String(e.message).slice(0,250)}); }
};
const behaviours = [
 async()=>{await click('Toggle theme'); await expect(page.locator('body')).toHaveAttribute('data-theme','dark'); await page.reload(); await expect(page.locator('body')).toHaveAttribute('data-theme','dark'); await click('Toggle theme'); await expect(page.locator('body')).toHaveAttribute('data-theme','light');},
 async()=>{await expect(button('Decrease')).toBeDisabled(); for(let i=0;i<4;i++) await click('Increase'); await expect(id('quantity')).toHaveText('5'); await expect(button('Increase')).toBeDisabled(); await click('Decrease'); await expect(id('quantity')).toHaveText('4');},
 async()=>{await click('Shipping'); await expect(id('shipping')).toBeVisible(); await expect(button('Shipping')).toHaveAttribute('aria-expanded','true'); await click('Returns'); await expect(id('shipping')).toBeHidden(); await expect(id('returns')).toBeVisible(); await click('Returns'); await expect(id('returns')).toBeHidden();},
 async()=>{await fill('Celsius','100'); await click('Convert'); await expect(id('result')).toContainText('212'); await fill('Celsius',''); await click('Convert'); await visibleText('Invalid'); await expect(id('result')).toBeEmpty();},
 async()=>{await click('Send'); await visibleText(''); await fill('Name','Ada'); await fill('Email','bad'); await fill('Message','Hello there friend'); await click('Send'); await expect(field('Email')).toHaveValue('bad'); await fill('Email','ada@example.com'); await click('Send'); await visibleText('Message sent'); await expect(field('Name')).toHaveValue('');},
 async()=>{await expect(page.locator('.product')).toHaveCount(3); await field('Category').selectOption({label:'Accessories'}); await expect(page.locator('.product')).toHaveCount(2); await click('Sort price'); await expect(page.locator('.product').first()).toContainText('Travel Mug');},
 async()=>{await click('Add expense'); await visibleText('Invalid'); await fill('Item','Lunch'); await fill('Amount','12'); await click('Add expense'); await expect(id('total')).toHaveText('$12.00'); await id('expenses').getByRole('button',{name:'Remove'}).click(); await expect(id('total')).toHaveText('$0.00');},
 async()=>{await click('Book'); await visibleText('Invalid'); await fill('Name','Ada'); await field('Slot').selectOption({label:'09:00'}); await click('Book'); await visibleText('Ada'); /* fix: the first '09:00' match is a hidden <option>; look for a visible one */ await expect(page.getByText('09:00',{exact:false}).filter({visible:true}).first()).toBeVisible({timeout:1500}); const opt=field('Slot').locator('option',{hasText:'09:00'}); if (!(await opt.count())) return; await expect(opt).toBeDisabled();},
 async()=>{/* fix: a page may have more than one 'Projects' link; the brief doesn't forbid it */ await page.getByRole('link',{name:'Projects',exact:true}).first().click(); await expect(page.getByRole('heading',{name:'Projects',exact:true})).toBeVisible(); await fill('Search','atlas'); await visibleText('Atlas'); await fill('Search','zzzz'); await visibleText('No matches'); /* fix: a page may have more than one 'About' link; the brief doesn't forbid it */ await page.getByRole('link',{name:'About',exact:true}).first().click(); await expect(page.getByRole('heading',{name:'About',exact:true})).toBeVisible();},
 async()=>{await click('Add task'); await visibleText('Invalid'); await fill('Task','Read'); await click('Add task'); await id('tasks').getByRole('checkbox').check(); await page.reload(); await click('Completed'); await expect(id('tasks')).toContainText('Read'); await click('Active'); await expect(id('tasks')).not.toContainText('Read'); await click('All'); await id('tasks').getByRole('button',{name:'Delete'}).click(); await expect(id('tasks')).not.toContainText('Read');}
];
await test('behaviour', behaviours[index]);
for (const width of [375,1280]) await test('layout-'+width, async()=>{
 await page.setViewportSize({width,height:800});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 await expect(page.getByRole('heading',{name:headings[index],exact:true})).toBeVisible();
});
let violations = null;
await test('accessibility', async()=>{ const r=await new AxeBuilder({page}).analyze(); violations=r.violations.length; expect(violations).toBe(0); });
await test('console', async()=>{expect(errors).toEqual([]);});
console.log(JSON.stringify({checks,consoleErrors:errors.length,accessibilityViolations:violations}));
await browser.close();
server.close();

