// npm install --no-save @electric-sql/pglite, then run from repository root.
import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const db=new PGlite()
const run=sql=>db.exec(sql)
const query=async sql=>(await db.query(sql)).rows
await run(`create role anon; create role authenticated;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users select md5(i::text)::uuid from generate_series(1,10000)i;`)
for(const f of ['supabase.sql','migration23.sql','migrations/024_personal.sql'])await run(fs.readFileSync(f,'utf8'))
await run(`insert into public.progress(id,state) select id,'{"xp":1}' from auth.users;
 insert into public.store_access(owner_id,provider,subscription_ref,product)
 select id,'internal',id::text,'test' from auth.users; analyze public.progress;`)
assert.equal((await query('select count(*)::int n from public.progress'))[0].n,10000)
for(const i of [1,5000,10000]){
 const id=(await query('select md5('+i+'::text)::uuid id'))[0].id
 await run("set role authenticated; set test.uid='"+id+"'")
 assert.deepEqual(await query('select id from public.progress'),[{id}])
 assert.deepEqual(await query('select owner_id from public.store_access'),[{owner_id:id}])
 assert.equal((await query("update public.progress set state='{}' where id<>auth.uid() returning id")).length,0)
 assert.equal((await query("update public.progress set state='{}' where revision=1 returning revision::int"))[0].revision,2)
 assert.equal((await query("update public.progress set state='{}' where revision=1 returning id")).length,0)
 await assert.rejects(run("update public.store_access set revoked_at=null"),{code:'42501'})
 await assert.rejects(run("update public.progress set state='{ \"roles\": {} }'"),{code:'23514'})
 await run('reset role')
}
await run("set role anon")
await assert.rejects(run('select id from public.progress'),{code:'42501'})
await run("reset role; delete from auth.users where id=md5('1')::uuid")
for(const table of ['progress','store_access'])assert.equal((await query('select count(*)::int n from public.'+table))[0].n,9999)
console.log('OK · 10000 synthetic profiles, 3 authenticated identities, anonymous denial, stale revision, cascade')
await db.close()
