// src/controllers/authController.js

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080"

// ---------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    let message = "Erro inesperado."
    try {
      const body = await response.json()
      message = body.message || body.error || message
    } catch { /* ignore */ }
    throw new Error(message)
  }

  return response.status === 204 ? null : response.json().catch(() => null)
}

async function getCsrfToken() {
  const data = await request("/api/auth/csrf")
  return data.token
}

// ---------------------------------------------------------------
// Auth básico
// ---------------------------------------------------------------

export async function login(email, password) {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/login", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
    body: JSON.stringify({ email, password }),
  })
}

export async function getCurrentAccount() {
  return request("/api/auth/me")
}

export async function logout() {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/logout", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
  })
}

// ---------------------------------------------------------------
// Recuperação de senha (deslogado)
// ---------------------------------------------------------------

export async function forgotPassword(email) {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/forgot-password", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
    body: JSON.stringify({ email }),
  })
}

export async function resetPassword(token, newPassword) {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/reset-password", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
    body: JSON.stringify({ token, newPassword }),
  })
}

// ---------------------------------------------------------------
// Atualização de acesso (logado)
// ---------------------------------------------------------------

export async function changePassword(currentPassword, newPassword) {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/change-password", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export async function changeEmail(currentPassword, newEmail) {
  const csrfToken = await getCsrfToken()

  return request("/api/auth/change-email", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrfToken },
    body: JSON.stringify({ currentPassword, newEmail }),
  })
}