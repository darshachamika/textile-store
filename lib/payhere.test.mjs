import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {config,validNotice} from './payhere.mjs'
test('sandbox requires explicit settings and cannot override COD',()=>{
 const env={LUMA_PAYHERE:'sandbox',PAYHERE_MERCHANT_ID:'42',PAYHERE_MERCHANT_SECRET:'test',LUMA_PUBLIC_URL:'https://example.org'}
 assert.equal(config({}),null)
 assert.equal(config({...env,LUMA_COD:'enabled'}),null)
 assert.equal(config({...env,LUMA_PUBLIC_URL:'http://example.org'}),null)
 assert.equal(config(env).id,'42')
})
test('notice binds merchant, amount, order and status',()=>{
 const hash=s=>createHash('md5').update(s).digest('hex').toUpperCase()
 const c={id:'42',secret:'test'}
 const data={merchant_id:'42',order_id:'TEST-1',payhere_amount:'450.00',payhere_currency:'LKR',status_code:'2',md5sig:hash('42TEST-1450.00LKR2'+hash('test'))}
 assert.ok(validNotice(data,c))
 for(const key of Object.keys(data))assert.equal(validNotice({...data,[key]:'0'},c),false)
})
