// "notify": sends a push notification to the other person when one of you does something.
// It makes its own push keys the first time it runs and keeps them in the private app_secrets table,
// so there is nothing secret to copy around by hand.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

// Supabase fills these in by itself: the new secret key first, the old service role key as a fallback.
const serverKey = String(Object.values(JSON.parse(
  Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0]
  || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
const admin = createClient(Deno.env.get('SUPABASE_URL')!, serverKey, {
  auth: { persistSession: false },
});
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

type Keys = { publicKey: string; privateKey: string };
async function pushKeys(): Promise<Keys> {
  const read = () => admin.from('app_secrets').select('value').eq('key', 'vapid').maybeSingle();
  const { data } = await read();
  if (data) return JSON.parse(data.value);
  const fresh = webpush.generateVAPIDKeys();
  const { error } = await admin.from('app_secrets').insert({ key: 'vapid', value: JSON.stringify(fresh) });
  if (error) { const again = await read(); return JSON.parse(again.data!.value); }
  return fresh;
}

// How each mood reads on a lock screen.
const MOOD_TEXT: Record<string, string> = {
  neutral: 'feeling okay', happy: 'feeling happy', excited: 'feeling excited', horny: 'in the mood 😏',
  tired: 'feeling tired', stressed: 'feeling stressed', sad: 'feeling a bit sad', grumpy: 'feeling grumpy',
  space: 'needing a little space', missing: 'missing you', cuddly: 'feeling cuddly', hangry: 'hangry', hungry: 'hungry',
  busy: 'busy today', sick: 'feeling unwell', disconnected: 'feeling a bit disconnected',
};

// A long random value kept in app_secrets, made the first time it's needed.
async function secret(key: string): Promise<string> {
  const read = () => admin.from('app_secrets').select('value').eq('key', key).maybeSingle();
  const { data } = await read();
  if (data) return data.value;
  const fresh = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
  const { error } = await admin.from('app_secrets').insert({ key, value: fresh });
  if (error) return (await read()).data!.value;
  return fresh;
}

// Dates are worked out in Hong Kong time.
const TZ = 'Asia/Hong_Kong';
const dayKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TZ });

// ── iPhone Calendar feed: GET ?cal=<secret> returns your countdowns as a subscribed calendar ──
const ics = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
async function calendarFeed(): Promise<Response> {
  const { data: rows } = await admin.from('countdowns').select('id,title,date,created_at').order('date');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Us//Diary//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Us', 'X-WR-CALDESC:Our countdowns', 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H',
  ];
  for (const r of rows || []) {
    const start = String(r.date).replace(/-/g, '');
    const next = new Date(r.date + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    lines.push('BEGIN:VEVENT', `UID:${r.id}@us-diary`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`,
      `SUMMARY:${ics(r.title)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return new Response(lines.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}

async function pushTo(subs: { endpoint: string; p256dh: string; auth: string }[], keys: Keys, payload: object) {
  webpush.setVapidDetails('mailto:us@example.com', keys.publicKey, keys.privateKey);
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 86400 });
      sent++;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
    }
  }));
  return sent;
}

// ── Every morning: a heads-up to both of you when a countdown is tomorrow or today ──
async function daily(keys: Keys) {
  const today = dayKey(new Date());
  const tomorrow = dayKey(new Date(Date.now() + 86400000));
  const { data: rows } = await admin.from('countdowns').select('title,date').in('date', [today, tomorrow]);
  if (!rows?.length) return 0;
  const { data: subs } = await admin.from('push_subscriptions').select('*');
  let sent = 0;
  for (const r of rows) {
    const title = r.date === today ? 'Today’s the day 🎉' : 'Tomorrow ✨';
    sent += await pushTo(subs || [], keys, { title, body: r.title, url: './#plans/coming', tag: `cd-${r.date}-${r.title}` });
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (req.method === 'GET') {
      const t = new URL(req.url).searchParams.get('cal');
      if (t && t === (await secret('calendar'))) return await calendarFeed();
      return new Response('Not found', { status: 404 });
    }
    const { kind, id } = await req.json();
    const keys = await pushKeys();
    if (kind === 'vapid') return json({ publicKey: keys.publicKey });
    if (kind === 'daily') {
      if (req.headers.get('x-cron') !== (await secret('cron'))) return json({ error: 'Not allowed' }, 403);
      return json({ ok: true, sent: await daily(keys) });
    }

    // Who is asking, and are they one of the two of you?
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user?.email) return json({ error: 'Not signed in' }, 401);
    const { data: allowed } = await admin.from('allowed_emails').select('email').ilike('email', user.email).maybeSingle();
    if (!allowed) return json({ error: 'Not allowed' }, 403);
    const { data: me } = await admin.from('profiles').select('name').eq('id', user.id).maybeSingle();
    const name = me?.name || 'Your person';

    if (kind === 'calendar') {
      return json({ url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/notify?cal=${await secret('calendar')}` });
    }
    if (kind === 'test') {
      const { data: mine } = await admin.from('push_subscriptions').select('*').eq('user_id', user.id);
      const sent = await pushTo(mine || [], keys, { title: 'It works 💕', body: 'This is how notifications will look', url: './#me', tag: 'test' });
      return json({ ok: true, sent });
    }

    let body = '';
    let url = './#diary';
    switch (kind) {
      case 'entry': {
        const { data: e } = await admin.from('entries').select('open_at').eq('id', id).maybeSingle();
        body = e?.open_at
          ? `wrote you a letter 💌 It opens ${new Date(e.open_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`
          : `wrote a new page`;
        break;
      }
      case 'reply': body = `replied to a page`; break;
      case 'reaction': body = `reacted to your page`; break;
      case 'answer': body = `answered today’s question`; url = './#question'; break;
      case 'nudge': {   // a besito, or a little typed note
        const { data: n } = await admin.from('nudges').select('message').eq('id', id).maybeSingle();
        body = n?.message ? n.message : `sent you a besito 💋`;
        break;
      }
      case 'mood': body = `is ${MOOD_TEXT[id] || 'checking in'} today`; break;
      case 'love': {
        const { data: l } = await admin.from('love_items').select('title').eq('id', id).maybeSingle();
        body = l ? `did something on your list: ${l.title}` : `did something on your list`;
        url = './#loved';
        break;
      }
      case 'countdown': {
        const { data: c } = await admin.from('countdowns').select('title').eq('id', id).maybeSingle();
        body = `added a countdown${c ? `: ${c.title}` : ''}`;
        url = './#plans/coming';
        break;
      }
      case 'idea': {
        const { data: i } = await admin.from('date_ideas').select('title').eq('id', id).maybeSingle();
        body = `dropped a date idea in the jar${i ? `: ${i.title}` : ''}`;
        url = './#jar';
        break;
      }
      case 'been': {
        const { data: i } = await admin.from('date_ideas').select('title').eq('id', id).maybeSingle();
        body = `added a date you’ve been on${i ? `: ${i.title}` : ''}`;
        url = './#plans/been';
        break;
      }
      case 'watch': {
        const { data: w } = await admin.from('watch_items').select('title').eq('id', id).maybeSingle();
        body = `added to the watch list${w ? `: ${w.title}` : ''} 🍿`;
        url = './#plans/watch';
        break;
      }
      case 'bill':     // La cuenta: what the other person owes for it, or that it's a treat
      case 'paid': {   // and when it's marked paid back
        const { data: b } = await admin.from('bills').select('place,lines,split,settled_at').eq('id', id).maybeSingle();
        const lines = (b?.lines || []) as { amount: number; paid_by: string }[];
        const paid = lines.reduce((n, l) => n + (l.paid_by === user.id ? l.amount : 0), 0);
        const total = lines.reduce((n, l) => n + l.amount, 0);
        const owe = Math.trunc((2 * paid - total) / 2);   // cents, worked out the same way as billNet in app.js
        const money = (c: number) => `HK$${(Math.abs(c) / 100).toLocaleString('en', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
        url = './#plans/bills';
        if (kind === 'paid') {
          if (!b?.settled_at) return json({ ok: true, sent: 0 });   // undone straight away
          body = owe > 0 && b.split !== 'treat' ? `got your ${money(owe)} for ${b.place}. You’re even 💸`
            : owe < 0 && b.split !== 'treat' ? `paid you back ${money(owe)} for ${b.place}. You’re even 💸`
            : `put away the bill for ${b.place}. You’re even 🧾`;
          break;
        }
        const says = !b ? '' : b.split === 'treat' ? '. It’s a treat' : owe > 0 ? `. You owe ${money(owe)}` : owe < 0 ? `. You’re owed ${money(owe)}` : '. You’re even';
        body = `added a bill${b ? `: ${b.place}` : ''}${says} 🧾`;
        break;
      }
      case 'suggest': {
        const { data: sg } = await admin.from('suggestions').select('body').eq('id', id).maybeSingle();
        body = `dropped a suggestion in the box 📬${sg ? ` ${sg.body.length > 120 ? sg.body.slice(0, 117) + '…' : sg.body}` : ''}`;
        break;
      }
      case 'pizza': {
        const { data: z } = await admin.from('pizza_places').select('name,slices').eq('id', id).maybeSingle();
        body = z ? `gave a pizza place ${z.slices} ${z.slices === 1 ? 'slice' : 'slices'}: ${z.name} 🍕` : `rated a pizza place 🍕`;
        url = './#plans/pizza';
        break;
      }
      case 'book': {
        const { data: b } = await admin.from('books').select('title').eq('id', id).maybeSingle();
        body = `added a book to the book club${b ? `: ${b.title}` : ''} 📚`;
        url = './#plans/books';
        break;
      }
      case 'reminder': {   // one for both of you, or for the other person; one just for yourself stays quiet
        const { data: r } = await admin.from('reminders').select('title,assignee').eq('id', id).maybeSingle();
        if (!r || r.assignee === user.id) return json({ ok: true, sent: 0 });
        body = `added a reminder for ${r.assignee ? 'you' : 'you both'}: ${r.title} ⏰`;
        break;
      }
      case 'doodle': {   // a drawn note, or a drawing you made together on the live canvas
        const { data: d } = await admin.from('doodles').select('kind').eq('id', id).maybeSingle();
        body = d?.kind === 'together' ? `saved your drawing together to the diary 🎨` : `drew you something ✏️`;
        url = `./#draw/${id}`;
        break;
      }
      case 'live': body = `wants to draw with you right now ✏️ Come draw`; url = './#draw/live'; break;
      case 'round': {   // Dibújalo: something new to draw
        const { data: r } = await admin.from('doodle_rounds').select('prompt').eq('id', id).maybeSingle();
        body = `Dibújalo ✏️ Draw this: ${r?.prompt || 'something new'}`;
        url = './#draw';
        break;
      }
      case 'drawn': {    // Dibújalo: one of you finished a drawing
        const { data: d } = await admin.from('doodles').select('round_id').eq('id', id).maybeSingle();
        if (!d?.round_id) return json({ ok: true, sent: 0 });
        const [{ data: r }, { data: both }] = await Promise.all([
          admin.from('doodle_rounds').select('prompt').eq('id', d.round_id).maybeSingle(),
          admin.from('doodles').select('author').eq('round_id', d.round_id),
        ]);
        body = (both?.length || 0) >= 2
          ? `finished “${r?.prompt || 'it'}” too. Time for the reveal 🎨`
          : `drew “${r?.prompt || 'it'}”. Your turn ✏️ No peeking`;
        url = './#draw';
        break;
      }
      default: return json({ ok: true, sent: 0 });
    }

    const { data: subs } = await admin.from('push_subscriptions').select('*').neq('user_id', user.id);
    return json({ ok: true, sent: await pushTo(subs || [], keys, { title: name, body, url, tag: kind }) });
  } catch (err) {
    return json({ error: String((err as Error)?.message || err) }, 500);
  }
});
