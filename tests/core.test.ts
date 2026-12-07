import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {services,serviceGroups} from '../data/services/index';
import {atSunrise,localNoon,monthDates,providerSchema} from '../lib/panchang/types';
import {contactSchema,whatsappUrl} from '../lib/contact';

test('every service uses its own local illustration', () => {
  const paths = new Set<string>();
  const artwork = new Set<string>();
  for (const {name, image} of services) {
    assert.match(image, /^\/images\/services\/illustrations\/[a-z0-9-]+\.svg$/, name.en);
    assert.ok(!paths.has(image), `Repeated illustration path for ${name.en}: ${image}`);
    const file = join('public', image);
    assert.ok(existsSync(file), `Missing illustration for ${name.en}: ${image}`);
    const svg = readFileSync(file, 'utf8');
    assert.ok(!artwork.has(svg), `Repeated illustration content for ${name.en}: ${image}`);
    paths.add(image);
    artwork.add(svg);
  }
});

test('complete catalogue preserves category counts and duplicate names with independent IDs',()=>{assert.equal(services.length,92);assert.deepEqual(serviceGroups.map(g=>services.filter(s=>s.group===g.en).length),[6,6,11,9,36,8,16]);assert.equal(new Set(services.map(s=>s.id)).size,services.length);assert.equal(services.filter(s=>s.name.en==='Vastu Shanti').length,2);for(const s of services)for(const field of ['name','about','significance','purpose','benefits','procedure','duration'] as const){assert.ok(s[field].en);assert.ok(s[field].hi);}});
test('civil month handles leap years and December',()=>{assert.equal(monthDates(2024,2).length,29);assert.equal(monthDates(2025,2).length,28);assert.equal(monthDates(2026,12).at(-1),'2026-12-31');});
test('sunrise uses interval containment and transition boundary chooses the next tithi',()=>{const list=[{name:'a',start:'2026-01-01T00:00:00Z',end:'2026-01-01T06:00:00Z'},{name:'b',start:'2026-01-01T06:00:00Z',end:'2026-01-02T06:00:00Z'}];assert.equal(atSunrise(list,'2026-01-01T06:00:00Z')?.name,'b');assert.equal(atSunrise(list,'2025-12-31T06:00:00Z'),undefined);});
test('IANA timezone noon handles IST and DST without using host timezone',()=>{assert.equal(localNoon('2026-01-15','Asia/Kolkata'),'2026-01-15T06:30:00.000Z');assert.equal(localNoon('2026-07-15','America/New_York'),'2026-07-15T16:00:00.000Z');assert.equal(localNoon('2026-01-15','America/New_York'),'2026-01-15T17:00:00.000Z');});
test('malformed Panchang responses cannot become available data',()=>{assert.equal(providerSchema.safeParse({sunrise:'tomorrow',tithi:[{name:'Random'}]}).success,false);});
test('enquiry rejects unknown services and malformed contacts',()=>{const good={name:'Test Person',phone:'+91 98765 43210',email:'',service:services[0].id,message:'Please tell me more about this service.',website:''};assert.equal(contactSchema.safeParse(good).success,true);assert.equal(contactSchema.safeParse({...good,service:'invented'}).success,false);assert.equal(contactSchema.safeParse({...good,website:'spam'}).success,false);assert.equal(contactSchema.safeParse({...good,phone:'abcdefg'}).success,false);});
test('WhatsApp refuses missing numbers and encodes the service and message',()=>{assert.equal(whatsappUrl('','Kundli Analysis'),null);const url=whatsappUrl('+91 98765 43210','Kundli Analysis','A & B')!;assert.match(url,/^https:\/\/wa.me\/919876543210\?/);assert.ok(decodeURIComponent(url).includes('Kundli Analysis'));assert.ok(decodeURIComponent(url).includes('A & B'));});
