require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

(async () => {
  const { data, error } = await supabase
    .from('tasks')
    .select('id, title, priority, completed, created_at')
    .limit(1);

  if (error) {
    console.log('QUERY_ERROR:', JSON.stringify(error, null, 2));
    process.exit(1);
  }

  console.log('QUERY_OK');
  console.log('ROWS:', JSON.stringify(data, null, 2));
})();
