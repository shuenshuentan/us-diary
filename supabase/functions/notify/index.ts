// "notify": sends a push notification to the other person when one of you does something.
// It makes its own push keys the first time it runs and keeps them in the private app_secrets table,
// so there is nothing secret to copy around by hand.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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
  space: 'needing a little space', missing: 'missing you', cuddly: 'feeling cuddly', hangry: 'hangry',
  busy: 'busy today', sick: 'feeling unwell',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { kind, id } = await req.json();
    const keys = await pushKeys();
    if (kind === 'vapid') return json({ publicKey: keys.publicKey });

    // Who is asking, and are they one of the two of you?
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user?.email) return json({ error: 'Not signed in' }, 401);
    const { data: allowed } = await admin.from('allowed_emails').select('email').ilike('email', user.email).maybeSingle();
    if (!allowed) return json({ error: 'Not allowed' }, 403);
    const { data: me } = await admin.from('profiles').select('name').eq('id', user.id).maybeSingle();
    const name = me?.name || 'Your person';

    let body = '';
    let url = './#diary';
    switch (kind) {
      case 'entry': {
        const { data: e } = await admin.from('entries').select('open_at').eq('id', id).maybeSingle();
        body = e?.open_at
          ? `${name} wrote you a letter 💌 It opens ${new Date(e.open_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}.`
          : `${name} wrote a new page`;
        break;
      }
      case 'reply': body = `${name} replied to a page`; break;
      case 'reaction': body = `${name} reacted to your page`; break;
      case 'answer': body = `${name} answered today’s question`; url = './#question'; break;
      case 'nudge': body = `${name} sent you a besito 💋`; break;
      case 'mood': body = `${name} is ${MOOD_TEXT[id] || 'checking in'} today`; break;
      case 'love': {
        const { data: l } = await admin.from('love_items').select('title').eq('id', id).maybeSingle();
        body = l ? `${name} did something on your list: ${l.title}` : `${name} did something on your list`;
        url = './#loved';
        break;
      }
      case 'countdown': {
        const { data: c } = await admin.from('countdowns').select('title').eq('id', id).maybeSingle();
        body = `${name} added a countdown${c ? `: ${c.title}` : ''}`;
        url = './#plans/coming';
        break;
      }
      default: return json({ ok: true, sent: 0 });
    }

    webpush.setVapidDetails('mailto:us@example.com', keys.publicKey, keys.privateKey);
    const { data: subs } = await admin.from('push_subscriptions').select('*').neq('user_id', user.id);
    let sent = 0;
    await Promise.all((subs || []).map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify({ title: 'Us', body, url, tag: kind }),
          { TTL: 86400 },
        );
        sent++;
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await admin.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
      }
    }));
    return json({ ok: true, sent });
  } catch (err) {
    return json({ error: String((err as Error)?.message || err) }, 500);
  }
});
