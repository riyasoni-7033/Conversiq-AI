import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hook/useAuth'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'


const Login = () => {
    const [ email, setEmail ] = useState('')
    const [ password, setPassword ] = useState('')

    const user = useSelector(state => state.auth.user)
    const loading = useSelector(state => state.auth.loading)

    const { handleLogin } = useAuth()

    const navigate = useNavigate()

    const submitForm = async (event) => {
        event.preventDefault()

        const payload = {
            email,
            password,
        }

        await handleLogin(payload)
        navigate("/")

    }

    if(!loading && user){
        return <Navigate to="/" replace />
    }

    return (
        <section className="relative min-h-screen px-4 py-6 sm:px-6 lg:px-8 app-shell">
            <div className="decorative-blob blob-pink" />
            <div className="decorative-blob blob-blue" />
            <div className="mx-auto flex min-h-[88vh] w-full max-w-5xl items-center justify-center">
                <div className="w-full max-w-md rounded-3xl glow-card p-8">
                    <div className="mb-6 text-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">PIXIAI</p>
                        <h1 className="text-4xl font-extrabold text-white tracking-tight">Login to Conversiq AI</h1>
                        <p className="mt-2 text-sm text-indigo-100">Secure access to your premium conversations.</p>
                    </div>

                    <form onSubmit={submitForm} className="mt-6 space-y-4">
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
                                placeholder="Enter password"
                                required
                                className="w-full rounded-xl light-border bg-[#111b33]/85 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40"
                            />
                        </div>
                        <button type="submit" className="w-full rounded-xl glow-button px-4 py-3 text-base font-bold">Login</button>
                    </form>

                    <p className="mt-5 text-center text-sm text-indigo-200">New to Conversiq AI?{' '}
                        <Link to="/register" className="font-semibold text-cyan-200 hover:text-white">Register now</Link>
                    </p>
                </div>
            </div>
        </section>
    )
}

export default Login