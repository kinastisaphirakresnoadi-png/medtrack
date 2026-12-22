const e=process.env,need=['SUPABASE_URL','SUPABASE_ANON_KEY','GOOGLE_CLIENT_ID'].filter(k=>!e[k]);
if(need.length)throw Error('Environment variable belum diisi: '+need);
require('fs').writeFileSync('public/config.js','const CONFIG='+JSON.stringify({url:e.SUPABASE_URL,anon:e.SUPABASE_ANON_KEY,google:e.GOOGLE_CLIENT_ID}));
