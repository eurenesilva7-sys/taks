
import { useState } from 'react'
import { Mail, Lock, ListTodo, Sun, Moon, ArrowRight } from 'lucide-react'
import { supabase } from '../supabase'
import toast from 'react-hot-toast'

export default function Login({ dark, toggleTheme }) {
  const [register, setRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        })

        if (error) throw error

        toast.success(
          data.session
            ? 'Conta criada com sucesso!'
            : 'Confirme sua conta pelo e-mail.'
        )

        setRegister(false)
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error

        toast.success('Login realizado!')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <button
        className="theme-button auth-theme"
        onClick={toggleTheme}
        aria-label="Alternar tema"
      >
        {dark ? <Sun /> : <Moon />}
      </button>

      <div className="auth-card">
        <div className="brand-icon">
          <ListTodo size={32} />
        </div>

        <h1>Task<span>Flow</span></h1>

        <p className="subtitle">
          Organize suas tarefas. Simplifique seu dia.
        </p>

        <h2>
          {register ? 'Crie sua conta' : 'Bem-vindo de volta'}
        </h2>

        <form onSubmit={handleSubmit}>
          <label>E-mail</label>

          <div className="input-group">
            <Mail size={19} />
            <input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label>Senha</label>

          <div className="input-group">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={8}
              autoComplete={
                register ? 'new-password' : 'current-password'
              }
              required
            />
          </div>

          <button
            className="primary-button full-button"
            disabled={loading}
          >
            {loading
              ? 'Aguarde...'
              : register ? 'Criar conta' : 'Entrar'}

            <ArrowRight size={18} />
          </button>
        </form>

        <p className="auth-footer">
          {register ? 'Já possui uma conta?' : 'Não possui uma conta?'}

          <button
            className="text-button"
            onClick={() => setRegister(!register)}
          >
            {register ? ' Entrar' : ' Cadastre-se'}
          </button>
        </p>
      </div>
    </main>
  )
}
