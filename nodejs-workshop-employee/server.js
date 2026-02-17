const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// =====================================================
// Demo data
// =====================================================
const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Charlie' },
  { id: 4, name: 'Diana' },
];

const posts = [
  { id: 1, userId: 1, title: 'Alice — Introduction to Angular' },
  { id: 2, userId: 1, title: 'Alice — RxJS Best Practices' },
  { id: 3, userId: 2, title: 'Bob — Understanding Observables' },
  { id: 4, userId: 2, title: 'Bob — State Management Tips' },
  { id: 5, userId: 3, title: 'Charlie — CSS Grid Mastery' },
  { id: 6, userId: 3, title: 'Charlie — TypeScript Generics' },
  { id: 7, userId: 4, title: 'Diana — Node.js Performance' },
  { id: 8, userId: 4, title: 'Diana — Docker for Devs' },
];

let orderCounter = 0;

// =====================================================
// Helper: artificial delay (so students can see in Network tab)
// =====================================================
function delayResponse(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// =====================================================
// GET /api/users — returns all users (fast: 300ms)
// =====================================================
app.get('/api/users', async (_req, res) => {
  await delayResponse(300);
  console.log(`[${new Date().toISOString()}] GET /api/users — 300ms`);
  res.json(users);
});

// =====================================================
// GET /api/users/:id/posts — returns posts for a user
// Delay scales with userId so students can clearly see
// concurrency differences (User1=800ms … User4=3200ms)
// =====================================================
app.get('/api/users/:id/posts', async (req, res) => {
  const userId = Number(req.params.id);
  const delayMs = userId * 800;                       // 800, 1600, 2400, 3200
  await delayResponse(delayMs);

  const userPosts = posts.filter((p) => p.userId === userId);
  console.log(`[${new Date().toISOString()}] GET /api/users/${userId}/posts — ${delayMs}ms — ${userPosts.length} posts`);
  res.json(userPosts);
});

// =====================================================
// POST /api/orders — simulates placing an order (2 s)
// Used for exhaustMap demo (prevent duplicate submit)
// =====================================================
app.post('/api/orders', async (_req, res) => {
  orderCounter++;
  const orderId = orderCounter;
  console.log(`[${new Date().toISOString()}] POST /api/orders — processing order #${orderId}…`);
  await delayResponse(2000);
  console.log(`[${new Date().toISOString()}] POST /api/orders — order #${orderId} confirmed`);
  res.json({ orderId, status: 'confirmed' });
});

// =====================================================
// POST /api/orders/reset — reset order counter
// =====================================================
app.post('/api/orders/reset', (_req, res) => {
  orderCounter = 0;
  res.json({ message: 'Order counter reset' });
});

// =====================================================
// GET /api/search?q=... — simulates search (1.5 s)
// Used for switchMap autocomplete demo
// =====================================================
app.get('/api/search', async (req, res) => {
  const query = (req.query.q || '').toString().toLowerCase();
  console.log(`[${new Date().toISOString()}] GET /api/search?q=${query} — processing…`);
  await delayResponse(1500);

  const results = posts.filter((p) => p.title.toLowerCase().includes(query));
  console.log(`[${new Date().toISOString()}] GET /api/search?q=${query} — ${results.length} results`);
  res.json(results);
});

// =====================================================
app.listen(PORT, () => {
  console.log(`\n🚀 RxJS Demo API running at http://localhost:${PORT}`);
  console.log('   Endpoints:');
  console.log('     GET  /api/users');
  console.log('     GET  /api/users/:id/posts');
  console.log('     POST /api/orders');
  console.log('     POST /api/orders/reset');
  console.log('     GET  /api/search?q=...\n');
});
