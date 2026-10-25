import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captureAttribution,decorateMixlabLink,cleanTouch} from '../src/lib/growth-attribution.ts';
const now=new Date('2026-11-02T00:00:00Z');
test('website campaign follows the public MixLab link without form content',()=>{
 const a=captureAttribution(new URL('https://transientlab.kr/?utm_source=imsta&utm_medium=qr&utm_campaign=launch_202611&utm_content=booth'),null,now);
 const url=decorateMixlabLink('https://mixlab.co.kr',a,'https://transientlab.kr');
 const b=captureAttribution(new URL(url),null,now);
 assert.equal(b.firstTouch.source,'imsta');assert.equal(b.visitorId,a.visitorId);assert.ok(!url.includes('email'));
});
test('direct revisit and Google OAuth referrer do not erase campaign',()=>{
 const a=captureAttribution(new URL('https://transientlab.kr/?utm_source=magazine'),null,now);
 const b=captureAttribution(new URL('https://mixlab.co.kr/dashboard'),a,now,'https://accounts.google.com/');
 assert.equal(b.firstTouch.source,'magazine');assert.equal(b.lastTouch.source,'magazine');
});
test('does not add identifiers to private project links and drops invalid labels',()=>{
 const a=captureAttribution(new URL('https://transientlab.kr'),null,now);
 assert.equal(decorateMixlabLink('https://mixlab.co.kr/projects/private',a,'https://transientlab.kr'),'https://mixlab.co.kr/projects/private');
 assert.equal(cleanTouch({source:'person@example.com',at:now.toISOString()},now),null);
});
