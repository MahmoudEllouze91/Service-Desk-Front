import { useState, type FormEvent } from 'react'
import { createRequest } from '../services/requestService'
import type { ServiceRequest, RequestUrgency } from '../types/request.types'
import { usePreferences } from '../../../app/PreferencesContext'

interface RequestFormProps {
  onCreated: (request: ServiceRequest) => void
}

function RequestForm({ onCreated }: RequestFormProps) {
  const { messages: t } = usePreferences()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [urgency, setUrgency] = useState<RequestUrgency>('NORMAL')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()
    if (
      trimmedTitle.length < 3 ||
      trimmedTitle.length > 100 ||
      trimmedDescription.length < 10 ||
      trimmedDescription.length > 2000
    ) {
      setError(
        trimmedTitle.length < 3 || trimmedTitle.length > 100
          ? t.titleLengthError
          : t.descriptionLengthError,
      )
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const request = await createRequest({
        title: trimmedTitle,
        description: trimmedDescription,
        category: category.trim(),
        status: 'NEW',
        urgency,
      })
      onCreated(request)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : t.unexpectedCreateError,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="request-title" className="form-label">
          {t.title}
        </label>
        <input
          id="request-title"
          className="form-control"
          type="text"
          value={title}
          minLength={3}
          maxLength={100}
          aria-describedby="request-title-length"
          onChange={(event) => {
            setTitle(event.target.value)
            setError(null)
          }}
          required
          autoComplete="off"
        />
        <div id="request-title-length" className="form-text">
          {t.titleLengthHint} · {title.trim().length}/100
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="request-description" className="form-label">
          {t.description}
        </label>
        <textarea
          id="request-description"
          className="form-control"
          rows={5}
          value={description}
          minLength={10}
          maxLength={2000}
          aria-describedby="request-description-length"
          onChange={(event) => {
            setDescription(event.target.value)
            setError(null)
          }}
          required
        />
        <div id="request-description-length" className="form-text">
          {t.descriptionLengthHint} · {description.trim().length}/2000
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <label htmlFor="request-category" className="form-label">
            {t.category}
          </label>
          <input
            id="request-category"
            className="form-control"
            type="text"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder={t.categoryPlaceholder}
            required
          />
        </div>

        <div className="col-md-6">
          <label htmlFor="request-urgency" className="form-label">
            {t.urgency}
          </label>
          <select
            id="request-urgency"
            className="form-select"
            value={urgency}
            onChange={(event) => {
              const selectedUrgency = event.target.value
              if (
                selectedUrgency === 'LOW' ||
                selectedUrgency === 'NORMAL' ||
                selectedUrgency === 'HIGH' ||
                selectedUrgency === 'CRITICAL'
              ) {
                setUrgency(selectedUrgency)
              }
            }}
          >
            <option value="LOW">{t.low}</option>
            <option value="NORMAL">{t.normal}</option>
            <option value="HIGH">{t.high}</option>
            <option value="CRITICAL">{t.critical}</option>
          </select>
        </div>
      </div>

      <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2">
        <a className="btn btn-outline-secondary" href="/requests">
          {t.cancel}
        </a>
        <button
          className="btn btn-primary"
          type="submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
              {t.submitting}
            </>
          ) : (
            t.submitRequest
          )}
        </button>
      </div>
    </form>
  )
}

export default RequestForm
