"use client"

import { useState } from "react"
import Login from "@modules/account/components/login"
import Register from "@modules/account/components/register"

export default function LoginTemplate() {
  const [registering, setRegistering] = useState(false)

  return (
    <div className="porto-container py-6 sm:py-10">
      <div className="account-auth">
        {registering ? <Register /> : <Login />}
        <aside className="account-panel bg-ui-bg-subtle">
          <h2 className="mb-3 text-lg font-bold">
            {registering ? "Вже маєте обліковий запис?" : "Ще не маєте облікового запису?"}
          </h2>
          <button
            type="button"
            onClick={() => setRegistering(!registering)}
            className="account-secondary"
            data-testid={registering ? "sign-in-switch" : "register-button"}
          >
            {registering ? "Увійти" : "Зареєструватися"}
          </button>
        </aside>
      </div>
    </div>
  )
}
