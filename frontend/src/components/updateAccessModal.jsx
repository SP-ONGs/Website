import { useState, useEffect } from "react"
import { changePassword, changeEmail, forgotPassword, getCurrentAccount } from "../controllers/authController.js"
import updateAccessStyle from "../styles/updateAccessModal.module.css"

import closeIconImage from "../../images/elements_vectors/CloseIcon.png"

export default function UpdateAccessModal({ onClose }) {
  const [step, setStep] = useState("choose")
  const [userEmail, setUserEmail] = useState("")
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotMessage, setForgotMessage] = useState("")

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    newEmail: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadEmail() {
      try {
        const account = await getCurrentAccount()
        if (account?.email) setUserEmail(account.email)
      } catch { /* ignore */ }
    }
    loadEmail()
  }, [])

  function resetFields() {
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "", newEmail: "" })
    setError("")
    setSuccess("")
    setForgotMessage("")
  }

  function goBack() {
    resetFields()
    setStep("choose")
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleForgotPassword() {
    if (!userEmail) {
      setForgotMessage("Não foi possível identificar seu e-mail.")
      return
    }

    setForgotLoading(true)
    setForgotMessage("")

    try {
      await forgotPassword(userEmail)
      setForgotMessage("Enviamos um link de recuperação para o seu e-mail.")
    } catch (err) {
      setForgotMessage(err.message || "Não foi possível enviar o e-mail.")
    } finally {
      setForgotLoading(false)
    }
  }

  async function submitPassword(e) {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (form.newPassword.length < 8 || form.newPassword.length > 72) {
      setError("A senha deve ter entre 8 e 72 caracteres.")
      return
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("As senhas não coincidem.")
      return
    }

    setLoading(true)
    try {
      await changePassword(form.currentPassword, form.newPassword)
      setSuccess("Senha atualizada com sucesso.")
      resetFields()
    } catch (err) {
      setError(err.message || "Não foi possível atualizar a senha.")
    } finally {
      setLoading(false)
    }
  }

  async function submitEmail(e) {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.newEmail)) {
      setError("Informe um e-mail válido.")
      return
    }

    setLoading(true)
    try {
      await changeEmail(form.currentPassword, form.newEmail)
      setSuccess("E-mail atualizado com sucesso.")
      resetFields()
    } catch (err) {
      setError(err.message || "Não foi possível atualizar o e-mail.")
    } finally {
      setLoading(false)
    }
  }

  const forgotButton = (
    <button
      type="button"
      className={updateAccessStyle.forgot_link}
      onClick={handleForgotPassword}
      disabled={forgotLoading}
    >
      {forgotLoading ? "Enviando..." : "Esqueceu sua senha?"}
    </button>
  )

  return (
    <>
      <div className="focus_BG" onClick={onClose}></div>

      <div className={updateAccessStyle.access_modal}>
        <button className={updateAccessStyle.close_button} onClick={onClose}>
          <img src={closeIconImage} alt="Fechar" />
        </button>

        {step === "choose" && (
          <>
            <h1 className={updateAccessStyle.title}>Atualizar acesso</h1>
            <p className={updateAccessStyle.subtitle}>O que você deseja alterar?</p>

            <div className={updateAccessStyle.choices}>
              <button
                className={updateAccessStyle.choice_button}
                onClick={() => { resetFields(); setStep("password") }}
              >
                <span className={updateAccessStyle.choice_icon}>🔒</span>
                <span>
                  <strong>Senha</strong>
                  <small>Trocar a senha de acesso</small>
                </span>
              </button>

              <button
                className={updateAccessStyle.choice_button}
                onClick={() => { resetFields(); setStep("email") }}
              >
                <span className={updateAccessStyle.choice_icon}>✉️</span>
                <span>
                  <strong>E-mail</strong>
                  <small>Trocar o e-mail de login</small>
                </span>
              </button>
            </div>
          </>
        )}

        {step === "password" && (
          <form className={updateAccessStyle.form} onSubmit={submitPassword}>
            <button type="button" className={updateAccessStyle.back_link} onClick={goBack}>
              ← Voltar
            </button>
            <h1 className={updateAccessStyle.title}>Trocar senha</h1>

            <label className={updateAccessStyle.field}>
              <span>Senha atual</span>
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => updateField("currentPassword", e.target.value)}
                required
              />
            </label>

            {forgotButton}

            <label className={updateAccessStyle.field}>
              <span>Nova senha</span>
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => updateField("newPassword", e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </label>

            <label className={updateAccessStyle.field}>
              <span>Confirmar nova senha</span>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </label>

            {error && <p className={updateAccessStyle.error}>{error}</p>}
            {success && <p className={updateAccessStyle.success}>{success}</p>}
            {forgotMessage && <p className={updateAccessStyle.info}>{forgotMessage}</p>}

            <button type="submit" className={updateAccessStyle.submit_button} disabled={loading}>
              {loading ? "Salvando..." : "Salvar senha"}
            </button>
          </form>
        )}

        {step === "email" && (
          <form className={updateAccessStyle.form} onSubmit={submitEmail}>
            <button type="button" className={updateAccessStyle.back_link} onClick={goBack}>
              ← Voltar
            </button>
            <h1 className={updateAccessStyle.title}>Trocar e-mail</h1>

            <label className={updateAccessStyle.field}>
              <span>Senha atual (para confirmar)</span>
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => updateField("currentPassword", e.target.value)}
                required
              />
            </label>

            {forgotButton}

            <label className={updateAccessStyle.field}>
              <span>Novo e-mail</span>
              <input
                type="email"
                value={form.newEmail}
                onChange={(e) => updateField("newEmail", e.target.value)}
                required
              />
            </label>

            {error && <p className={updateAccessStyle.error}>{error}</p>}
            {success && <p className={updateAccessStyle.success}>{success}</p>}
            {forgotMessage && <p className={updateAccessStyle.info}>{forgotMessage}</p>}

            <button type="submit" className={updateAccessStyle.submit_button} disabled={loading}>
              {loading ? "Salvando..." : "Salvar e-mail"}
            </button>
          </form>
        )}
      </div>
    </>
  )
}