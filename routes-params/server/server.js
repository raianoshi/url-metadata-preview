const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

const PORT = 5001;

// Fake database
const users = [
  { id: 1, name: 'Alice', role: 'admin' },
  { id: 2, name: 'Bob', role: 'user' },
  { id: 3, name: 'Charlie', role: 'admin' }
];

// Query param route
app.get('/api/users', (req, res) => {
  const role = req.query.role;

  if (role) {
    return res.json(users.filter(u => u.role === role));
  }

  res.json(users);
});

// Route param
app.get('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);

  if (!user) return res.status(404).json({ error: 'Not found' });

  res.json(user);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});