(async () => {
  const API = 'http://localhost:5000/api'
  try {
    const loginRes = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@school.com', password: 'admin123' })
    })
    const login = await loginRes.json()
    if (!login.data) return console.error('Login failed', login)
    const token = login.data.token
    console.log('Got token length', token.length)

    const eventRes = await fetch(`${API}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ title: 'Tmp JS Test Event', type: 'Event', date: '2025-08-22', time: '10:00 - 12:00', location: 'JS Hall', attendees: 'All', priority: 'medium', description: 'Created by tmp script' })
    })

    const eventJson = await eventRes.json()
    console.log('create event response:', eventJson)
  } catch (err) {
    console.error('err', err)
  }
})();
