// ─── Your settings ──────────────────────────────────────────────
// 1. Create a free project at https://supabase.com
// 2. Project Settings → API → copy "Project URL" and the "anon public" key here.
//    (The anon key is meant to be public; your data is protected by the
//     database rules in supabase/schema.sql, which only allow your two emails.)

export const SUPABASE_URL = 'https://zljzixcpmunngwkylgdf.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpsanppeGNwbXVubmd3a3lsZ2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNzgyMzMsImV4cCI6MjExMjk1NDIzM30.OB3gJEnNViXGS0XO31luzbgCAbuL6EPVsGpqL-whMiQ';

// The two of you. In Supabase → Authentication → Users, add each email with
// your 6-digit code as the password. The app only ever asks "who's opening?"
// and the code, once per phone.
export const PEOPLE = [
  { name: 'Shuen', email: 'shuen@example.com', character: 'arch' },
  { name: 'Claudia', email: 'claudia@example.com', character: 'cloud' },
];

// Public key for push notifications (see README). Leave as-is to turn them off.
export const VAPID_PUBLIC_KEY = 'YOUR-VAPID-PUBLIC-KEY';

export const APP_NAME = 'Us';


// Quick reactions: the iMessage tapbacks. "+" lets you pick any emoji.
export const REACTIONS = ['❤️', '👍', '👎', '😂', '‼️', '❓'];

// The day you got together (YYYY-MM-DD), for the "days together" count. null hides it.
export const TOGETHER_SINCE = null;


// A private link that iPhone Calendar can subscribe to (filled in during setup).
// It lists your countdowns and reminders, and updates by itself.
export const CALENDAR_FEED = null;
