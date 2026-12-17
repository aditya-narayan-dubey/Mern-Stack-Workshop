import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { homedir } from 'node:os'
import { join } from 'node:path'

const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')

export function portal(server) {
  const db = new DatabaseSync(process.env.STUDENT_DB || join(homedir(), '.campus-students.sqlite'))
  db.exec('CREATE TABLE IF NOT EXISTS students(email TEXT PRIMARY KEY, profile TEXT, salt TEXT, hash BLOB)')
  const sessions = new Map()
  server.httpServer?.once('close', () => db.close())

  server.middlewares.use('/api/student', async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function send(status, body) {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    const id = req.headers.cookie?.match(/(?:^|; *)campus=([a-f0-9]{64})/)?.[1]
    const cookie = (value, age) => res.setHeader('Set-Cookie',
      `campus=${value}; HttpOnly; SameSite=Strict; Path=/api/student; Max-Age=${age}`)
    for (const [key, session] of sessions) {
      if (session.expires <= Date.now()) sessions.delete(key)
    }
    if (req.method === 'GET') return send(200, sessions.get(id)?.profile ?? null)
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host &&
         req.headers.origin !== 'https://' + req.headers.host)) return send(403, 'Invalid request.')
    try {
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 8192) return send(413, 'Form too large.')
      }
      const data = JSON.parse(raw)
      const field = name => typeof data?.[name] === 'string' ? data[name].trim() : ''
      const action = field('action')
      if (action === 'logout') {
        sessions.delete(id)
        cookie('', 0)
        return send(200, null)
      }
      const email = field('email').toLowerCase()
      const password = data?.password
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
          typeof password !== 'string' || password.trim().length < 8 || password.length > 128)
        return send(400, 'Enter a valid email and a password of 8 to 128 characters.')
      let profile
      if (action === 'register') {
        const first = field('first'), last = field('last'), mobile = field('mobile'), course = field('course')
        if (![first, last, course].every(v => v && v.length <= 80) || !/^\d{10}$/.test(mobile))
          return send(400, 'Check your name, course and 10-digit mobile number.')
        profile = { first, last, email, mobile, course }
        const salt = token()
        const hash = await derive(password, salt, 64)
        const result = db.prepare('INSERT OR IGNORE INTO students VALUES (?, ?, ?, ?)')
          .run(email, JSON.stringify(profile), salt, hash)
        if (!result.changes) return send(409, 'Email already registered. Sign in instead.')
      } else if (action === 'login') {
        const row = db.prepare('SELECT * FROM students WHERE email = ?').get(email)
        const hash = await derive(password, row?.salt ?? token(), 64)
        if (!row || !timingSafeEqual(hash, row.hash)) return send(401, 'Incorrect email or password.')
        profile = JSON.parse(row.profile)
      } else return send(400, 'Unknown action.')
      sessions.delete(id)
      const key = token()
      sessions.set(key, { profile, expires: Date.now() + 3600000 })
      cookie(key, 3600)
      send(200, profile)
    } catch {
      send(400, 'Could not process your request. Please try again.')
    }
  })
}

