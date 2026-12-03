import { useState, useEffect } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('中');
  const [filter, setFilter] = useState('全部');

  const fetchTasks = async () => {
    const res = await axios.get(`${API}/tasks`, { params: { filter } });
    setTasks(res.data);
  };

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const addTask = async () => {
    if (!title.trim()) return alert('请输入任务内容');
    await axios.post(`${API}/tasks`, { title, priority });
    setTitle('');
    fetchTasks();
  };

  const toggleComplete = async (id, status) => {
    await axios.patch(`${API}/tasks/${id}`, { completed: !status });
    fetchTasks();
  };

  const delTask = async (id) => {
    if (!confirm('确定要删除该任务？')) return;
    await axios.delete(`${API}/tasks/${id}`);
    fetchTasks();
  };

  const getPriorityColor = (p) => {
    if (p === '高') return '#ef4444';
    if (p === '中') return '#f59e0b';
    return '#10b981';
  };

  return (
    <div style={{ maxWidth: '720px', margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui' }}>
      <h1 style={{ textAlign: 'center', color: '#222' }}>✅ 智能任务管理系统</h1>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input
          style={{ flex: 1, minWidth: '200px', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '16px' }}
          placeholder="输入新任务..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '16px' }}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="高">高优先级</option>
          <option value="中">中优先级</option>
          <option value="低">低优先级</option>
        </select>
        <button
          onClick={addTask}
          style={{ padding: '10px 18px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '16px' }}
        >
          添加任务
        </button>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <span style={{ marginRight: '8px' }}>筛选：</span>
        {['全部', '高', '中', '低'].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            style={{
              margin: '0 4px',
              padding: '6px 12px',
              border: filter === item ? '1px solid #3b82f6' : '1px solid #ddd',
              background: filter === item ? '#3b82f6' : '#fff',
              color: filter === item ? '#fff' : '#333',
              borderRadius: '20px',
              cursor: 'pointer'
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {tasks.map((t) => (
          <div
            key={t.id}
            style={{
              padding: '14px 16px',
              border: '1px solid #eee',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#fff',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}
          >
            <div style={{ flex: 1 }}>
              <span
                style={{
                  textDecoration: t.completed ? 'line-through' : 'none',
                  color: t.completed ? '#888' : '#222',
                  fontSize: '16px'
                }}
              >
                {t.title}
              </span>
              <span
                style={{
                  marginLeft: '12px',
                  padding: '3px 8px',
                  borderRadius: '4px',
                  fontSize: '13px',
                  color: '#fff',
                  background: getPriorityColor(t.priority)
                }}
              >
                {t.priority}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => toggleComplete(t.id, t.completed)}
                style={{
                  padding: '6px 10px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  background: t.completed ? '#10b981' : '#888',
                  color: '#fff'
                }}
              >
                {t.completed ? '未完成' : '完成'}
              </button>
              <button
                onClick={() => delTask(t.id)}
                style={{
                  padding: '6px 10px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  background: '#ef4444',
                  color: '#fff'
                }}
              >
                删除
              </button>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p style={{ textAlign: 'center', color: '#888' }}>暂无任务</p>}
      </div>
    </div>
  );
}

export default App;
