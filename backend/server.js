require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// 查询任务列表，按创建时间倒序，支持优先级筛选
app.get('/api/tasks', async (req, res) => {
  try {
    const { filter } = req.query;
    let query = supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (filter && filter !== '全部') {
      query = query.eq('priority', filter);
    }
    const { data, error } = await query;
    if (error) throw error;
    return res.json(data);
  } catch (err) {
    console.error('GET /api/tasks error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// 添加新任务
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, priority } = req.body;
    if (!title || !priority) {
      return res.status(400).json({ error: 'title 和 priority 不能为空' });
    }
    const { data, error } = await supabase
      .from('tasks')
      .insert([{ title, priority }])
      .select('*');
    if (error) throw error;
    return res.json(data[0]);
  } catch (err) {
    console.error('POST /api/tasks error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// 切换任务完成状态，操作字段 completed
app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;
    const { data, error } = await supabase
      .from('tasks')
      .update({ completed })
      .eq('id', id)
      .select('*');
    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: '任务不存在' });
    }
    return res.json(data[0]);
  } catch (err) {
    console.error('PATCH /api/tasks/:id error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// 删除任务
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/tasks/:id error:', err);
    return res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`后端服务启动：http://localhost:${PORT}`);
  });
}

module.exports = app;
