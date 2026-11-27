import RequestTable from '../components/RequestTable'
import { useRequest } from '../hooks/useRequest'
import { usePreferences } from '../../../app/PreferencesContext'
import { useAuth } from '../../../app/AuthContext'

function RequestPage() {
  const { messages: t } = usePreferences()
  const { user } = useAuth()
  const {
    requests,
    page,
    pageSize,
    titleFilter,
    statusFilter,
    urgencyFilter,
    assignedToMe,
    sortBy,
    sortOrder,
    total,
    totalPages,
    loading,
    error,
    setPage,
    setPageSize,
    setTitleFilter,
    setStatusFilter,
    setUrgencyFilter,
    setAssignedToMe,
    setSortBy,
    setSortOrder,
    reload,
    advanceStatus,
    assignOperator,
  } = useRequest()

  return (
    <main className="container py-3">
      <header className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">{t.requests}</h1>
          <p className="text-body-secondary mb-0">{t.requestsDescription}</p>
        </div>
        {user?.role !== 'OPERATOR' && (
          <a className="btn btn-primary" href="/requests/new">
            {t.createRequest}
          </a>
        )}
      </header>

      <section
        className="card border-0 shadow-sm"
        aria-labelledby="requests-heading"
      >
        <div className="card-header bg-white d-flex align-items-center justify-content-between py-3">
          <h2 id="requests-heading" className="h5 mb-0">
            {user?.role === 'REQUESTER' ? t.myRequests : t.allRequests}
          </h2>
          {!loading && !error && (
            <span className="badge rounded-pill text-bg-light">
              {total} {total === 1 ? t.request : t.requestsPlural}
            </span>
          )}
        </div>

        <div className="card-body border-bottom">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-4">
              <label htmlFor="request-title-filter" className="form-label">
                {t.filterByTitle}
              </label>
              <input
                id="request-title-filter"
                className="form-control"
                type="search"
                placeholder={t.searchRequestTitles}
                value={titleFilter}
                onChange={(event) => setTitleFilter(event.target.value)}
              />
            </div>
            <div className="col-12 col-md-4">
              <label htmlFor="request-status-filter" className="form-label">
                {t.filterByStatus}
              </label>
              <select
                id="request-status-filter"
                className="form-select"
                value={statusFilter}
                onChange={(event) => {
                  const value = event.target.value
                  if (
                    value === '' ||
                    value === 'NEW' ||
                    value === 'IN_PROGRESS' ||
                    value === 'RESOLVED'
                  ) {
                    setStatusFilter(value)
                  }
                }}
              >
                <option value="">{t.allStatuses}</option>
                <option value="NEW">{t.new}</option>
                <option value="IN_PROGRESS">{t.inProgress}</option>
                <option value="RESOLVED">{t.resolved}</option>
              </select>
            </div>
            <div className="col-12 col-md-4">
              <label htmlFor="request-urgency-filter" className="form-label">
                {t.filterByUrgency}
              </label>
              <select
                id="request-urgency-filter"
                className="form-select"
                value={urgencyFilter}
                onChange={(event) => {
                  const value = event.target.value
                  if (
                    value === '' ||
                    value === 'LOW' ||
                    value === 'NORMAL' ||
                    value === 'HIGH' ||
                    value === 'CRITICAL'
                  ) {
                    setUrgencyFilter(value)
                  }
                }}
              >
                <option value="">{t.allUrgencies}</option>
                <option value="LOW">{t.low}</option>
                <option value="NORMAL">{t.normal}</option>
                <option value="HIGH">{t.high}</option>
                <option value="CRITICAL">{t.critical}</option>
              </select>
            </div>
            {user?.role === 'OPERATOR' && (
              <fieldset className="col-12 mt-3">
                <legend className="form-label mb-2">{t.requestScope}</legend>
                <div className="d-flex flex-wrap gap-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      id="requests-scope-all"
                      name="requests-scope"
                      type="radio"
                      checked={!assignedToMe}
                      onChange={() => setAssignedToMe(false)}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="requests-scope-all"
                    >
                      {t.allRequests}
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      id="requests-scope-assigned"
                      name="requests-scope"
                      type="radio"
                      checked={assignedToMe}
                      onChange={() => setAssignedToMe(true)}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="requests-scope-assigned"
                    >
                      {t.assignedToMe}
                    </label>
                  </div>
                </div>
              </fieldset>
            )}
          </div>
        </div>

        {loading ? (
          <div className="d-flex align-items-center gap-2 p-4" role="status">
            <span
              className="spinner-border spinner-border-sm text-primary"
              aria-hidden="true"
            />
            <span>{t.loadingRequests}</span>
          </div>
        ) : error ? (
          <div className="alert alert-danger m-4 mb-0" role="alert">
            <p className="mb-2">{error}</p>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={reload}
            >
              {t.tryAgain}
            </button>
          </div>
        ) : (
          <>
            {requests.length === 0 ? (
              <div className="text-center text-body-secondary py-5">
                <p className="fw-semibold mb-1">{t.noMatchingRequests}</p>
                <p className="mb-0">{t.adjustFilters}</p>
              </div>
            ) : (
              <RequestTable
                requests={requests}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onAdvanceStatus={advanceStatus}
                onAssignOperator={assignOperator}
                onSort={(column) => {
                  if (sortBy === column) {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                  } else {
                    setSortBy(column)
                    setSortOrder('desc')
                  }
                }}
              />
            )}
            <div className="card-footer bg-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
              <div className="small text-body-secondary" aria-live="polite">
                {total === 0
                  ? t.noRequestsToDisplay
                  : `${t.showing} ${(page - 1) * pageSize + 1}–${Math.min(
                      page * pageSize,
                      total,
                    )} ${t.of} ${total}`}
              </div>
              <div className="d-flex align-items-center gap-3">
                <label
                  className="d-flex align-items-center gap-2 small text-nowrap"
                  htmlFor="requests-page-size"
                >
                  {t.perPage}
                  <select
                    id="requests-page-size"
                    className="form-select form-select-sm"
                    value={pageSize}
                    onChange={(event) =>
                      setPageSize(Number(event.target.value))
                    }
                  >
                    {[10, 25, 50].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <nav aria-label={t.requestPages}>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
                      <button
                        className="page-link"
                        type="button"
                        onClick={() => setPage(page - 1)}
                        disabled={page <= 1 || loading}
                        aria-label={t.previous}
                      >
                        {t.previous}
                      </button>
                    </li>
                    <li className="page-item disabled">
                      <span className="page-link">
                        {t.page} {page} {t.of} {totalPages}
                      </span>
                    </li>
                    <li
                      className={`page-item${page >= totalPages ? ' disabled' : ''}`}
                    >
                      <button
                        className="page-link"
                        type="button"
                        onClick={() => setPage(page + 1)}
                        disabled={page >= totalPages || loading}
                        aria-label={t.next}
                      >
                        {t.next}
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default RequestPage
