const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const filter = req.query.filter;
      let query = supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter && filter !== '全部') {
        query = query.eq('priority', filter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { title, priority } = req.body || {};
      if (!title || !priority) {
        return res.status(400).json({ error: 'title 和 priority 不能为空' });
      }

      const { data, error } = await supabase
        .from('tasks')
        .insert([{ title, priority }])
        .select('*');
      if (error) throw error;
      return res.status(200).json(data[0]);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('GET/POST /api/tasks error:', err);
    return res.status(500).json({ error: err.message });
  }
}
