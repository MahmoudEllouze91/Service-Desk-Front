import { useState } from 'react'
import RequestForm from '../components/RequestForm'
import type { ServiceRequest } from '../types/request.types'
import { usePreferences } from '../../../app/PreferencesContext'
import { useAuth } from '../../../app/AuthContext'

function CreateRequestPage() {
  const { messages: t } = usePreferences()
  const { user } = useAuth()
  const [createdRequest, setCreatedRequest] = useState<ServiceRequest | null>(
    null,
  )

  if (user?.role === 'OPERATOR') {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">
          {t.operatorCannotCreateRequests}
        </div>
        <a className="btn btn-outline-secondary" href="/requests">
          {t.backToRequests}
        </a>
      </main>
    )
  }

  return (
    <main className="container py-5">
      <a className="text-decoration-none" href="/requests">
        &larr; {t.backToRequests}
      </a>

      <header className="mt-4 mb-4">
        <p className="text-uppercase small fw-semibold text-primary mb-1">
          {t.serviceDesk}
        </p>
        <h1 className="h2 mb-1">{t.createARequest}</h1>
        <p className="text-body-secondary mb-0">{t.createRequestDescription}</p>
      </header>

      {createdRequest && (
        <div className="alert alert-success" role="status">
          <p className="fw-semibold mb-1">{t.requestSubmitted}</p>
          <p className="mb-0">
            {t.requestId}{' '}
            <span className="font-monospace">{createdRequest.id}</span>
            {' · '}
            <a href="/requests">{t.viewAllRequests}</a>
          </p>
        </div>
      )}

      {!createdRequest && (
        <section className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <RequestForm onCreated={setCreatedRequest} />
          </div>
        </section>
      )}
    </main>
  )
}

export default CreateRequestPage