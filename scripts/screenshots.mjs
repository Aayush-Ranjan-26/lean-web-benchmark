import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const candidates=['05-contact','06-products','07-budget','08-booking'];
const task=candidates.find(t=>['A','B'].every(a=>fs.existsSync(path.resolve('runs',t,a,'1/index.html'))));
if(!task) throw Error('No medium task has both first-run entry pages');
const browser=await chromium.launch();
const facts=[];
for (const width of [375,1280]) for (const arm of ['A','B']) {
 const page=await browser.newPage({viewport:{width,height:850}});
 await page.goto(pathToFileURL(path.resolve('runs',task,arm,'1/index.html')).href);
 await page.screenshot({path:`demo/${arm}-${width}.png`,fullPage:true});
 const info=await page.evaluate(()=>({height:document.documentElement.scrollHeight,buttons:document.querySelectorAll('button').length,fields:document.querySelectorAll('input,select,textarea').length}));
 facts.push(`- ${arm} at ${width}px has ${info.fields} fields, ${info.buttons} buttons and a page height of ${info.height}px.`);
 await page.close();
}
fs.writeFileSync('demo/README.md',`# Comparison\n\nTask: ${task}, run 1. Screenshots use the same browser and viewport height of 850px.\n\n${facts.join('\n')}\n`);
await browser.close();
