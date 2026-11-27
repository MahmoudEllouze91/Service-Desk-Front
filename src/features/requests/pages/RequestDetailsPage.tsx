import { useEffect, useRef, useState } from 'react'
import { getRequest } from '../services/requestService'
import type { RequestDetails, RequestStatus } from '../types/request.types'
import { usePreferences } from '../../../app/PreferencesContext'

interface RequestDetailsPageProps {
  requestId: string
}

const statusStyles: Record<RequestStatus, string> = {
  NEW: 'sd-tag sd-tag--status-new',
  IN_PROGRESS: 'sd-tag sd-tag--status-in-progress',
  RESOLVED: 'sd-tag sd-tag--status-resolved',
}

function formatLabel(
  value: string,
  messages: ReturnType<typeof usePreferences>['messages'],
) {
  if (value === 'NEW') return messages.new
  if (value === 'IN_PROGRESS') return messages.inProgress
  if (value === 'RESOLVED') return messages.resolved
  if (value === 'LOW') return messages.low
  if (value === 'NORMAL') return messages.normal
  if (value === 'HIGH') return messages.high
  if (value === 'CRITICAL') return messages.critical

  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatDate(value: string, locale: string, unknownDate: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? unknownDate
    : date.toLocaleString(locale)
}

function formatUserName(
  user: RequestDetails['userCreator'] | null,
  notRecorded: string,
): string {
  if (!user) {
    return notRecorded
  }
  const name = [user.firstname, user.lastname]
    .filter((part) => part !== null && part.trim().length > 0)
    .join(' ')
  return name || user.email
}

function RequestDetailsPage({ requestId }: RequestDetailsPageProps) {
  const { language, messages: t } = usePreferences()
  const messagesRef = useRef(t)
  useEffect(() => {
    messagesRef.current = t
  }, [t])
  const [request, setRequest] = useState<RequestDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadRequest() {
      try {
        setRequest(await getRequest(requestId, controller.signal))
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : messagesRef.current.unexpectedRequestLoadError,
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadRequest()
    return () => controller.abort()
  }, [requestId])

  return (
    <main className="container py-5">
      <a className="text-decoration-none" href="/requests">
        &larr; {t.backToRequests}
      </a>

      <header className="mt-4 mb-4">
        <p className="text-uppercase small fw-semibold text-primary mb-1">
          {t.serviceDesk}
        </p>
        <h1 className="h2 mb-1">{t.requestDetails}</h1>
      </header>

      {loading ? (
        <div className="d-flex align-items-center gap-2 p-4" role="status">
          <span
            className="spinner-border spinner-border-sm text-primary"
            aria-hidden="true"
          />
          <span>{t.loadingRequest}</span>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : request ? (
        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <section className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
                  <h2 className="h3 mb-0">{request.title}</h2>
                  <span
                    className={`${statusStyles[request.status]} align-self-start`}
                  >
                    {formatLabel(request.status, t)}
                  </span>
                </div>
                <p className="text-body-secondary mb-4">
                  {request.description}
                </p>
                <dl className="row mb-0">
                  <dt className="col-sm-4">{t.category}</dt>
                  <dd className="col-sm-8">{request.category}</dd>
                  <dt className="col-sm-4">{t.urgency}</dt>
                  <dd className="col-sm-8">{formatLabel(request.urgency, t)}</dd>
                  <dt className="col-sm-4">{t.creator}</dt>
                  <dd className="col-sm-8">
                    {formatUserName(request.userCreator, t.notRecorded)}
                  </dd>
                  <dt className="col-sm-4">{t.assignedOperator}</dt>
                  <dd className="col-sm-8">
                    {formatUserName(request.assignedOperator, t.notRecorded)}
                  </dd>
                  <dt className="col-sm-4">{t.dateCreated}</dt>
                  <dd className="col-sm-8 mb-0">
                    {formatDate(
                      request.createdAt,
                      language === 'fr' ? 'fr-FR' : 'en-US',
                      t.unknownDate,
                    )}
                  </dd>
                </dl>
              </div>
            </section>
          </div>

          <div className="col-12 col-lg-5">
            <section
              className="card border-0 shadow-sm"
              aria-labelledby="status-history-title"
            >
              <div className="card-header bg-white py-3">
                <h2 id="status-history-title" className="h5 mb-0">
                  {t.statusHistory}
                </h2>
              </div>
              {request.statusHistory.length === 0 ? (
                <p className="card-body text-body-secondary mb-0">
                  {t.noStatusHistory}
                </p>
              ) : (
                <ol className="list-group list-group-flush">
                  {request.statusHistory.map((entry) => (
                    <li key={entry.id} className="list-group-item px-3 py-3">
                      <div className="d-flex justify-content-between align-items-start gap-3">
                        <div>
                          <span
                            className={statusStyles[entry.status]}
                          >
                            {formatLabel(entry.status, t)}
                          </span>
                          <div className="small text-body-secondary mt-2">
                            {t.changedBy}{' '}
                            {formatUserName(entry.assigningUser, t.notRecorded)}
                          </div>
                        </div>
                        <time
                          className="small text-body-secondary text-end"
                          dateTime={entry.createdAt}
                        >
                          {formatDate(
                            entry.createdAt,
                            language === 'fr' ? 'fr-FR' : 'en-US',
                            t.unknownDate,
                          )}
                        </time>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </main>
  )
}

export default RequestDetailsPage
