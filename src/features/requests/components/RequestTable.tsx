import { useEffect, useRef, useState } from 'react'
import type {
  RequestSortBy,
  RequestSortOrder,
  RequestListItem,
} from '../types/request.types'
import { usePreferences } from '../../../app/PreferencesContext'
import { useAuth } from '../../../app/AuthContext'
import { getUsers } from '../services/userService'
import type { ServiceUser } from '../types/user.types'

interface RequestTableProps {
  requests: RequestListItem[]
  sortBy: RequestSortBy
  sortOrder: RequestSortOrder
  onSort: (column: RequestSortBy) => void
  onAdvanceStatus: (requestId: string) => Promise<void>
  onAssignOperator: (requestId: string, operatorId: string) => Promise<void>
}

const urgencyStyles: Record<RequestListItem['urgency'], string> = {
  LOW: 'sd-tag sd-tag--urgency-low',
  NORMAL: 'sd-tag sd-tag--urgency-normal',
  HIGH: 'sd-tag sd-tag--urgency-high',
  CRITICAL: 'sd-tag sd-tag--urgency-critical',
}

const statusStyles: Record<RequestListItem['status'], string> = {
  NEW: 'sd-tag sd-tag--status-new',
  IN_PROGRESS: 'sd-tag sd-tag--status-in-progress',
  RESOLVED: 'sd-tag sd-tag--status-resolved',
}

function formatLabel(
  value: string,
  messages: ReturnType<typeof usePreferences>['messages'],
) {
  const knownLabels: Record<string, string> = {
    NEW: messages.new,
    IN_PROGRESS: messages.inProgress,
    RESOLVED: messages.resolved,
    LOW: messages.low,
    NORMAL: messages.normal,
    HIGH: messages.high,
    CRITICAL: messages.critical,
  }
  if (knownLabels[value]) return knownLabels[value]

  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatDate(value: string, locale: string, unknown: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? unknown
    : `${date.toLocaleDateString(locale)} ${date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`
}

function formatUserName(user: RequestListItem['userCreator']) {
  const name = [user.firstname, user.lastname]
    .filter((part) => part !== null && part.trim().length > 0)
    .join(' ')
  return name || user.email
}

interface SortableHeaderProps {
  label: string
  column: RequestSortBy
  sortBy: RequestSortBy
  sortOrder: RequestSortOrder
  onSort: (column: RequestSortBy) => void
}

function SortableHeader({
  label,
  column,
  sortBy,
  sortOrder,
  onSort,
}: SortableHeaderProps) {
  const { messages: t } = usePreferences()
  const isActive = sortBy === column
  const nextOrder = isActive && sortOrder === 'desc' ? 'asc' : 'desc'
  const arrow = isActive ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'
  const orderLabel = nextOrder === 'asc' ? t.ascending : t.descending

  return (
    <th
      scope="col"
      aria-sort={
        isActive ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'
      }
    >
      <button
        type="button"
        className="request-table__sort"
        onClick={() => onSort(column)}
        aria-label={
          isActive
            ? `${label}, ${t.sorted} ${sortOrder === 'asc' ? t.ascending : t.descending}; ${t.activateToSort} ${orderLabel}`
            : `${t.sortBy} ${label} ${t.descendingOrder}`
        }
      >
        {label}
        <span aria-hidden="true">{arrow}</span>
      </button>
    </th>
  )
}

function RequestTable({
  requests,
  sortBy,
  sortOrder,
  onSort,
  onAdvanceStatus,
  onAssignOperator,
}: RequestTableProps) {
  const [selectedRequest, setSelectedRequest] =
    useState<RequestListItem | null>(null)
  const [dialogMode, setDialogMode] = useState<'status' | 'assignment'>(
    'status',
  )
  const [changingStatus, setChangingStatus] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [operators, setOperators] = useState<ServiceUser[] | null>(null)
  const [operatorsLoading, setOperatorsLoading] = useState(false)
  const [selectedOperatorId, setSelectedOperatorId] = useState('')
  const [operatorError, setOperatorError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { language, messages: t } = usePreferences()
  const { user } = useAuth()
  const isRequester = user?.role === 'REQUESTER'

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (selectedRequest && !dialog.open) {
      dialog.showModal()
    } else if (!selectedRequest && dialog.open) {
      dialog.close()
    }
  }, [selectedRequest])

  useEffect(() => {
    if (dialogMode !== 'assignment' || !selectedRequest || operators !== null) {
      return
    }

    const controller = new AbortController()
    async function loadOperators() {
      setOperatorsLoading(true)
      setOperatorError(null)
      try {
        const users = await getUsers(controller.signal)
        setOperators(users.filter((user) => user.role === 'OPERATOR'))
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setOperatorError(
            requestError instanceof Error
              ? requestError.message
              : t.unexpectedOperatorsLoadError,
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setOperatorsLoading(false)
        }
      }
    }

    void loadOperators()
    return () => controller.abort()
  }, [dialogMode, operators, selectedRequest, t.unexpectedOperatorsLoadError])

  function closeDialog() {
    if (!changingStatus && !assigning) {
      dialogRef.current?.close()
      setSelectedRequest(null)
      setStatusError(null)
      setOperatorError(null)
      setSelectedOperatorId('')
    }
  }

  async function confirmOperatorAssignment() {
    if (!selectedRequest || !selectedOperatorId) return

    setAssigning(true)
    setOperatorError(null)
    try {
      await onAssignOperator(selectedRequest.id, selectedOperatorId)
      dialogRef.current?.close()
      setSelectedRequest(null)
      setSelectedOperatorId('')
    } catch (requestError) {
      setOperatorError(
        requestError instanceof Error
          ? requestError.message
          : t.unexpectedAssignmentError,
      )
    } finally {
      setAssigning(false)
    }
  }

  async function confirmStatusChange() {
    if (!selectedRequest) return

    setChangingStatus(true)
    setStatusError(null)
    try {
      await onAdvanceStatus(selectedRequest.id)
      dialogRef.current?.close()
      setSelectedRequest(null)
    } catch (requestError) {
      setStatusError(
        requestError instanceof Error
          ? requestError.message
          : t.unexpectedStatusChangeError,
      )
    } finally {
      setChangingStatus(false)
    }
  }

  const nextStatus =
    selectedRequest?.status === 'NEW'
      ? 'IN_PROGRESS'
      : selectedRequest?.status === 'IN_PROGRESS'
        ? 'RESOLVED'
        : null

  return (
    <>
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 request-table">
          <thead className="table-light">
            <tr>
              <SortableHeader
                label={t.title}
                column="title"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col">{t.category}</th>
              <SortableHeader
                label={t.status}
                column="status"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              <th scope="col">{t.urgency}</th>
              <th scope="col">{t.creator}</th>
              <th scope="col">{t.assignedOperator}</th>
              <SortableHeader
                label={t.dateCreated}
                column="createdAt"
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={onSort}
              />
              {!isRequester && <th scope="col">{t.actions}</th>}
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td className="request-table__summary">
                  <a
                    className="fw-semibold text-decoration-none"
                    href={`/requests/${encodeURIComponent(request.id)}`}
                  >
                    {request.title}
                  </a>
                </td>
                <td>{request.category}</td>
                <td>
                  <span className={statusStyles[request.status]}>
                    {formatLabel(request.status, t)}
                  </span>
                </td>
                <td>
                  <span className={urgencyStyles[request.urgency]}>
                    {formatLabel(request.urgency, t)}
                  </span>
                </td>
                <td>{formatUserName(request.userCreator)}</td>
                <td>
                  {request.assignedOperator ? (
                    formatUserName(request.assignedOperator)
                  ) : isRequester ? (
                    <span className="text-body-secondary font-sans">
                      {t.unassigned}
                    </span>
                  ) : (
                    <span className="text-body-secondary font-sans">
                      <button
                        type="button"
                        className="btn btn-link p-0 text-body-secondary font-sans"
                        onClick={() => {
                          setDialogMode('assignment')
                          setOperatorError(null)
                          setSelectedOperatorId('')
                          setSelectedRequest(request)
                        }}
                      >
                        {t.unassigned}
                      </button>
                    </span>
                  )}
                </td>
                <td className="text-nowrap">
                  {formatDate(
                    request.createdAt,
                    language === 'fr' ? 'fr-FR' : 'en-US',
                    t.unknown,
                  )}
                </td>
                {!isRequester && (
                  <td>
                    {request.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        aria-label={`${t.advanceStatus}: ${request.title} ${t.to} ${formatLabel(
                          request.status === 'NEW'
                            ? 'IN_PROGRESS'
                            : 'RESOLVED',
                          t,
                        )}`}
                        title={t.advanceStatus}
                        onClick={() => {
                          setStatusError(null)
                          setDialogMode('status')
                          setSelectedRequest(request)
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="currentColor"
                          viewBox="0 0 16 16"
                          aria-hidden="true"
                        >
                          <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.418A6 6 0 1 1 8 2z" />
                          <path d="M8 4.5a.5.5 0 0 1 .5.5v3.25l2.25 1.35a.5.5 0 1 1-.514.858l-2.5-1.5A.5.5 0 0 1 7.5 8.5V5a.5.5 0 0 1 .5-.5" />
                        </svg>
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog
        ref={dialogRef}
        className="request-status-dialog"
        aria-labelledby="status-confirmation-title"
        onClose={() => {
          setSelectedRequest(null)
          setStatusError(null)
          setOperatorError(null)
        }}
        onCancel={(event) => {
          if (changingStatus || assigning) event.preventDefault()
        }}
      >
        {selectedRequest && (
          <div className="card border-0 shadow">
            <div className="card-header bg-white d-flex justify-content-between align-items-center">
              <h2 id="status-confirmation-title" className="h5 mb-0">
                {dialogMode === 'assignment'
                  ? t.assignOperator
                  : t.changeStatus}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label={t.close}
                onClick={closeDialog}
                disabled={changingStatus || assigning}
              />
            </div>
            <div className="card-body">
              {dialogMode === 'assignment' ? (
                <>
                  <p>
                    {t.assignTo} <strong>{selectedRequest.title}</strong>
                  </p>
                  <label htmlFor="request-operator" className="form-label">
                    {t.selectOperator}
                  </label>
                  <select
                    id="request-operator"
                    className="form-select"
                    value={selectedOperatorId}
                    disabled={operatorsLoading || assigning || !operators?.length}
                    onChange={(event) =>
                      setSelectedOperatorId(event.target.value)
                    }
                  >
                    <option value="">
                      {operatorsLoading
                        ? t.loadingOperators
                        : operators?.length
                          ? t.selectOperator
                          : t.noOperatorsAvailable}
                    </option>
                    {operators?.map((operator) => (
                      <option key={operator.id} value={operator.id}>
                        {formatUserName(operator)}
                      </option>
                    ))}
                  </select>
                  {operatorError && (
                    <div className="alert alert-danger mt-3 mb-0" role="alert">
                      {operatorError}
                    </div>
                  )}
                  {assigning && (
                    <div className="d-flex align-items-center gap-2 mt-3" role="status">
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      />
                      <span>{t.assigning}</span>
                    </div>
                  )}
                </>
              ) : (
                nextStatus && (
                  <>
                    <p>
                      {t.advance} <strong>{selectedRequest.title}</strong>{' '}
                      {t.from}{' '}
                      <strong>{formatLabel(selectedRequest.status, t)}</strong>{' '}
                      {t.to} <strong>{formatLabel(nextStatus, t)}</strong>?
                    </p>
                    {statusError && (
                      <div className="alert alert-danger mb-0" role="alert">
                        {statusError}
                      </div>
                    )}
                  </>
                )
              )}
            </div>
            {dialogMode === 'assignment' ? (
              <div className="card-footer bg-white d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeDialog}
                  disabled={assigning}
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void confirmOperatorAssignment()}
                  disabled={
                    assigning ||
                    operatorsLoading ||
                    !selectedOperatorId
                  }
                >
                  {assigning ? t.assigning : t.confirm}
                </button>
              </div>
            ) : (
              <div className="card-footer bg-white d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeDialog}
                  disabled={changingStatus}
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void confirmStatusChange()}
                  disabled={changingStatus || !nextStatus}
                >
                  {changingStatus ? t.changing : t.confirm}
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}

export default RequestTable
