import { useEffect, useState } from 'react'
import './App.css'

async function request(data) {
  const response = await fetch('/api/student', data && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result)
  return result
}

function Campus() {
  return <aside>
    <strong><svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
      <path fill="#ffcf78" d="M0 11 18 2l18 9-18 9zM7 17l11 6 11-6v7q-11 9-22 0zM33 13h2v12h-2z"/>
    </svg>Campus</strong>
    <h1>Your student<br/>space.</h1>
    <svg className="scene" viewBox="0 0 480 390" aria-hidden="true">
      <circle cx="326" cy="151" r="112" fill="#ffcf78"/>
      <path d="M60 94q12-4 20 7 6-14 20-15m15-32q10 0 15 8 5-10 16-10" stroke="#fff4d7" strokeWidth="3" fill="none"/>
      <path fill="#65ac97" d="M0 192Q94 93 245 219T480 137V390H0"/>
      <path fill="#e99663" d="M0 238H480V354H0z"/>
      {Array.from({length:12},(_,i)=><path key={i} fill="#193f42" d={`M${i*41+8} 315v-39a10 10 0 0 1 20 0v39z`}/>)}
      <path fill="#fff1cf" d="M122 350V205L240 142l118 63v145z"/>
      <path fill="#b5573f" d="M94 214 240 132l146 82z"/>
      <path stroke="#ffcf78" strokeWidth="4" d="M240 134V71"/>
      <path fill="#fb9468" d="M242 71h56l-13 13 13 13h-56z"/>
      <circle cx="240" cy="178" r="20" fill="#fff1cf"/>
      <path stroke="#143f40" strokeWidth="3" fill="none" d="M240 164v14l10 5"/>
      <path fill="#215858" d="M143 234h194v111H143z"/>
      {[148,190,275,317].map(x=><rect key={x} x={x} y="229" width="15" height="113" fill="#ffe4ad"/>)}
      <path fill="#102f36" d="M215 347v-65a25 25 0 0 1 50 0v65zM0 333H480V390H0"/>
      <path fill="#edaa70" d="M134 333h212l60 57H74z"/>
      <path stroke="#bc654b" strokeWidth="6" d="M120 349h240M100 368h280"/>
      {[42,91,391,446].map((x,i)=><ellipse key={x} cx={x} cy="271" rx="31" ry={i%3?77:107} fill={i%3?'#30776b':'#174c48'}/>)}
      <path fill="#102f36" d="M0 305q107-17 174 85H0M480 291q-120 6-175 99h175"/>
    </svg>
  </aside>
}

export default function App() {
  const [student, setStudent] = useState(null)
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let active = true
    request().then(user => { if (active) setStudent(user) })
      .catch(() => { if (active) setError('Cannot connect to the student server.') })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [])

  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    if (register && fields.password !== fields.confirm) return setError('Passwords do not match.')
    delete fields.confirm
    setBusy(true)
    try {
      setStudent(await request({ ...fields, action: student ? 'logout' : register ? 'register' : 'login' }))
      setRegister(false)
      setVisible(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return <main>
    <Campus/>
    <section>
      <small>STUDENT PORTAL</small>
      <h2>{student ? 'Hi, ' + student.first + '!' : register ? 'Create account' : 'Welcome back'}</h2>
      <p>{student ? 'Your student profile' : register ? 'Enter your details to get started.' : 'Sign in to access your student profile.'}</p>
      <form key={student ? 'profile' : String(register)} onSubmit={submit}>
        {student ? <dl>
          <dt>Full name</dt><dd>{student.first} {student.last}</dd>
          <dt>Email address</dt><dd>{student.email}</dd>
          <dt>Mobile number</dt><dd>{student.mobile}</dd>
          <dt>Course</dt><dd>{student.course}</dd>
        </dl> : <>
          {register && <div className="pair">
            <label>First name<input name="first" autoComplete="given-name" maxLength="80" required/></label>
            <label>Last name<input name="last" autoComplete="family-name" maxLength="80" required/></label>
          </div>}
          <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength="254" required/></label>
          {register && <div className="pair">
            <label>Mobile number<input name="mobile" type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[0-9]{10}" maxLength="10" placeholder="10 digits" required/></label>
            <label>Course<input name="course" placeholder="e.g. B.Tech" maxLength="80" required/></label>
          </div>}
          <label>Password<span>
            <input name="password" type={visible?'text':'password'} autoComplete={register?'new-password':'current-password'} placeholder="At least 8 characters" minLength="8" maxLength="128" required/>
            <button type="button" onClick={()=>setVisible(!visible)}>{visible?'Hide':'Show'}</button>
          </span></label>
          {register && <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" placeholder="Repeat your password" required/></label>}
        </>}
        {error && <div role="alert">{error}</div>}
        <button className="primary" disabled={busy}>{busy?'Please wait…':student?'Sign out':register?'Create account':'Sign in'} <b>→</b></button>
      </form>
      {!student && <footer>{register?'Already registered?':'New to Campus?'} <button disabled={busy} onClick={()=>{
        setRegister(!register)
        setVisible(false)
        setError('')
      }}>{register?'Sign in':'Create account'}</button></footer>}
    </section>
  </main>
}

