// Run locally with node --test scorecard.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext,Script} from 'node:vm'
const html=readFileSync(new URL('scorecard.html',import.meta.url),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
new Script(script)
const judge=runInNewContext(script.slice(0,script.indexOf('const by='))+'\ncompare')
const row=(p={})=>({checks:Array(18).fill(true),judged:true,block:false,time:60,fees:0,...p})
test('unscored attempts never win',()=>assert.match(judge([row({judged:false}),row()],50,2).title,/score/))
test('leak overrides a perfect score',()=>assert.match(judge([row({block:true}),row()],50,2).title,/reviewer again/))
test('both fail, fix instructions',()=>assert.match(judge([row({block:true}),row({checks:Array(17).fill(true)})],50,2).title,/Revise/))
test('unknown effort does not become zero',()=>assert.match(judge([row({time:NaN}),row()],50,2).detail,/Add the time/))
test('charge full reviewer effort and prorate time across 3 cases',()=>assert.match(judge([row(),row({time:30,fees:5})],60,6).detail,/650\.00/))
test('equal results prefer the simpler route',()=>assert.match(judge([row(),row()],80,12).title,/writer alone/))
test('local-only worksheet has all six ready prompts',()=>{
 assert.equal(html.match(/<textarea /g)?.length,6)
 assert.equal(html.match(/\[Paste the writer/g)?.length,3)
 assert(!script.match(/fetch\(|sendBeacon|XMLHttpRequest/))
 assert.match(html,/connect-src 'none'/)
 for(const c of ['A','B','C'])assert.equal((html.match(new RegExp(c+'1 \\|','g'))||[]).length,2)
})

