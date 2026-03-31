import React, { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hook/useAuth'
import { useNavigate } from 'react-router'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'


const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const { handleRegister } = useAuth()
  const navigate = useNavigate()

  const loading = useSelector(state => state.auth.loading)
  const user = useSelector(state => state.auth.user)
  if (loading) {
    return <div>Loading...</div>
  }
  if (user) {
    return <Navigate to="/" replace />
  }

  const submitForm = async (event) => {
    event.preventDefault()

    const payload = {
      username,
      email,
      password,
    }
    await handleRegister(payload)
    navigate('/')
    setUsername('')
    setEmail('')
    setPassword('')
  }

  return (
    <section className="relative min-h-screen px-4 py-6 sm:px-6 lg:px-8 app-shell">
      <div className="decorative-blob blob-pink" />
      <div className="decorative-blob blob-blue" />
      <div className="mx-auto flex min-h-[88vh] w-full max-w-5xl items-center justify-center">
        <div className="w-full max-w-md rounded-3xl glow-card p-8">
          <div className="mb-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">PIXIAI</p>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">Create Your Account</h1>
            <p className="mt-2 text-sm text-indigo-100">Start with premium AI chat experience and own your workflow.</p>
          </div>

          <form onSubmit={submitForm} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="mb-2 block text-sm font-medium text-indigo-100">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Choose a username"
                required
                className="w-full rounded-xl light-border bg-[#111b33]/85 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-indigo-100">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl light-border bg-[#111b33]/85 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-indigo-100">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create your password"
                required
                className="w-full rounded-xl light-border bg-[#111b33]/85 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
              />
            </div>

            <button type="submit" className="w-full rounded-xl glow-button px-4 py-3 text-base font-bold">Register</button>
          </form>

          <p className="mt-5 text-center text-sm text-indigo-200">Already registered?{' '}
            <Link to="/login" className="font-semibold text-cyan-200 hover:text-white">Log in</Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default Register