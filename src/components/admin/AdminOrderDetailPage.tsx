import { useState, type FormEvent } from 'react'
import type { User } from 'firebase/auth'
import type { AdminOrder, ShipmentStage, ShipmentType } from '../../lib/commerceApi'
import { getArgentinaDateInputValue, isDateRangeOrdered } from '../../lib/deliveryEstimate'
import { getOrderStatusLabel, getPaymentStatusLabel } from '../../lib/orderLabels'
import {
  getShipmentStageOptions,
  normalizeShipmentStageForType,
  isShipmentStageForType,
} from '../../lib/shipment'
import { OrderMessages } from '../OrderMessages'

export type AdminShipmentFeedback = {
  kind: 'success' | 'error'
  message: string
} | null

type AdminDeliveryEstimateMode = 'none' | 'range' | 'today' | 'date'

type AdminOrderDetailPageProps = {
  order: AdminOrder
  user: User
  adminError: string
  shipmentBusy: boolean
  refundVerificationBusy: boolean
  onBack: () => void
  onOrderStatus: (status: 'preparing' | 'shipped' | 'delivered') => void
  onVerifyRefund: () => void
  onShipmentSave: (
    event: FormEvent<HTMLFormElement>,
    orderId: string,
    setFeedback: (feedback: AdminShipmentFeedback) => void,
  ) => void
}

const money = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

function getDefaultEstimateMode(
  order: Pick<AdminOrder, 'estimatedDeliveryStart' | 'estimatedDeliveryEnd'>,
): AdminDeliveryEstimateMode {
  const hasSingleDate = Boolean(
    order.estimatedDeliveryStart &&
      order.estimatedDeliveryStart === order.estimatedDeliveryEnd,
  )
  const hasEstimate = Boolean(order.estimatedDeliveryStart && order.estimatedDeliveryEnd)
  if (!hasEstimate) return 'none'
  if (!hasSingleDate) return 'range'
  return order.estimatedDeliveryStart === getArgentinaDateInputValue() ? 'today' : 'date'
}

function getInitialShipmentStage(
  order: Pick<AdminOrder, 'shipmentStage' | 'status' | 'shipmentType'>,
  type: ShipmentType,
): ShipmentStage {
  const fallbackStage: ShipmentStage = order.shipmentStage ??
    (order.status === 'shipped'
      ? order.shipmentType === 'international' ? 'international_transit' : 'local_transit'
      : order.status === 'delivered' ? 'delivered' : 'preparing')
  return normalizeShipmentStageForType(fallbackStage, type)
}

export function AdminOrderDetailPage({
  order,
  user,
  adminError,
  shipmentBusy,
  refundVerificationBusy,
  onBack,
  onOrderStatus,
  onVerifyRefund,
  onShipmentSave,
}: AdminOrderDetailPageProps) {
  const formKey = [
    order.id,
    order.shipmentType,
    order.shipmentStage,
    order.status,
    order.estimatedDeliveryStart,
    order.estimatedDeliveryEnd,
    order.shipmentStageDetail,
    order.trackingCarrier,
    order.trackingCode,
    order.trackingUrl,
  ].join('|')
  const initialShipmentType = order.shipmentType ?? 'local'
  const [shipmentType, setShipmentType] = useState<ShipmentType>(initialShipmentType)
  const [shipmentStage, setShipmentStage] = useState<ShipmentStage>(
    () => getInitialShipmentStage(order, initialShipmentType),
  )
  const [estimateMode, setEstimateMode] = useState<AdminDeliveryEstimateMode>(
    () => getDefaultEstimateMode(order),
  )
  const [singleDate, setSingleDate] = useState(order.estimatedDeliveryStart ?? '')
  const [rangeStart, setRangeStart] = useState(order.estimatedDeliveryStart ?? '')
  const [rangeEnd, setRangeEnd] = useState(order.estimatedDeliveryEnd ?? '')
  const [shipmentFeedback, setShipmentFeedback] = useState<AdminShipmentFeedback>(null)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [previousFormKey, setPreviousFormKey] = useState(formKey)
  if (previousFormKey !== formKey) {
    const type = order.shipmentType ?? 'local'
    setPreviousFormKey(formKey)
    setShipmentType(type)
    setShipmentStage(getInitialShipmentStage(order, type))
    setEstimateMode(getDefaultEstimateMode(order))
    setSingleDate(order.estimatedDeliveryStart ?? '')
    setRangeStart(order.estimatedDeliveryStart ?? '')
    setRangeEnd(order.estimatedDeliveryEnd ?? '')
  }
  const stageOptions = getShipmentStageOptions(shipmentType)

  function updateRangeDate(which: 'start' | 'end', value: string) {
    const nextStart = which === 'start' ? value : rangeStart
    const nextEnd = which === 'end' ? value : rangeEnd
    if (which === 'start') setRangeStart(value)
    else setRangeEnd(value)

    if (estimateMode === 'range' && nextStart && nextEnd && !isDateRangeOrdered(nextStart, nextEnd)) {
      setShipmentFeedback({
        kind: 'error',
        message: 'La fecha “Desde” debe ser igual o anterior a “Hasta”.',
      })
      return
    }

    setShipmentFeedback((current) => current?.kind === 'error' ? null : current)
  }

  const createdAt = order.createdAt?._seconds
    ? new Date(order.createdAt._seconds * 1000).toLocaleString('es-AR')
    : 'Pedido reciente'

  return (
    <section className="admin-order-detail-page" aria-labelledby="admin-order-detail-title">
      <div className="admin-order-detail-toolbar">
        <button className="admin-order-back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Todos los pedidos
        </button>
        <span className="admin-order-detail-hint">Ficha independiente del pedido</span>
      </div>

      <header className="admin-order-detail-heading">
        <div>
          <span className="admin-order-detail-kicker">OPERACIONES · PEDIDO</span>
          <h3 id="admin-order-detail-title">
            Pedido {order.id.slice(0, 8).toLocaleUpperCase('es-AR')}
          </h3>
          <p>{createdAt} <span aria-hidden="true">·</span> {order.id}</p>
        </div>
        <span className={`admin-order-status status-${order.status}`}>
          {getOrderStatusLabel(order.status)}
        </span>
      </header>

      {adminError && <p className="profile-form-error admin-error" role="alert">{adminError}</p>}

      {order.status === 'cancellation_refund_pending' && (
        <section className="admin-order-refund-panel" aria-labelledby="admin-order-refund-title">
          <div>
            <h4 id="admin-order-refund-title">Devolución pendiente de verificación</h4>
            <p>
              Gestioná primero el reembolso en Mercado Pago. Después verificá el estado para cerrar
              la solicitud en Lúmina.
            </p>
            {order.paymentId && <span>ID de pago en Mercado Pago: {order.paymentId}</span>}
          </div>
          <button
            className="admin-order-action"
            type="button"
            disabled={refundVerificationBusy}
            onClick={onVerifyRefund}
          >
            {refundVerificationBusy ? 'Verificando…' : 'Verificar devolución'}
          </button>
        </section>
      )}

      <div className="admin-order-detail-grid">
        <section className="admin-order-detail-card" aria-labelledby="admin-order-customer-title">
          <div className="admin-order-detail-section-heading">
            <span>01</span>
            <h4 id="admin-order-customer-title">Cliente y entrega</h4>
          </div>
          <dl className="admin-order-shipping-details">
            <div><dt>Nombre</dt><dd>{order.customerName}</dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a></dd></div>
            <div>
              <dt>Dirección</dt>
              <dd>
                {order.shipping.address}
                {order.shipping.apartment ? `, ${order.shipping.apartment}` : ''}
                <br />
                {order.shipping.city}, {order.shipping.province} {order.shipping.postalCode}
              </dd>
            </div>
          </dl>
        </section>

        <section className="admin-order-detail-card" aria-labelledby="admin-order-items-title">
          <div className="admin-order-detail-section-heading">
            <span>02</span>
            <h4 id="admin-order-items-title">Artículos y pago</h4>
          </div>
          <ul className="admin-order-detail-items">
            {order.items.map((item) => (
              <li key={item.id}>
                <span><b>{item.quantity} ×</b> {item.name}</span>
                <strong>{money.format(item.lineTotal)}</strong>
              </li>
            ))}
          </ul>
          <dl className="admin-order-detail-totals">
            <div><dt>Subtotal</dt><dd>{money.format(order.subtotal)}</dd></div>
            <div><dt>Envío</dt><dd>{order.shippingCost ? money.format(order.shippingCost) : 'Gratis'}</dd></div>
            <div><dt>Pago</dt><dd>{getPaymentStatusLabel(order.paymentStatus)}</dd></div>
            <div className="admin-order-grand-total"><dt>Total</dt><dd>{money.format(order.total)}</dd></div>
          </dl>
        </section>
      </div>

      {order.paymentStatus === 'approved' && order.status !== 'cancellation_refund_pending' && (
        <>
          <section className="admin-order-detail-card admin-order-workflow" aria-labelledby="admin-order-workflow-title">
            <div className="admin-order-detail-section-heading">
              <span>03</span>
              <div>
                <h4 id="admin-order-workflow-title">Estado del pedido</h4>
                <p>Avanzá o corregí la etapa desde el seguimiento detallado.</p>
              </div>
            </div>
            <div className="admin-order-workflow-actions">
              {order.status === 'new' && (
                <button className="admin-order-action" type="button" onClick={() => onOrderStatus('preparing')}>
                  Preparar pedido
                </button>
              )}
              {order.status === 'preparing' && (
                <button className="admin-order-action" type="button" onClick={() => onOrderStatus('shipped')}>
                  Marcar como enviado
                </button>
              )}
              {order.status === 'shipped' && (
                <button className="admin-order-action" type="button" onClick={() => onOrderStatus('delivered')}>
                  Marcar como entregado
                </button>
              )}
            </div>
          </section>

          <section className="admin-order-detail-card" aria-labelledby="admin-order-shipment-title">
            <div className="admin-order-detail-section-heading">
              <span>04</span>
              <div>
                <h4 id="admin-order-shipment-title">Envío y seguimiento</h4>
                <p>Podés retroceder etapas para corregir inconvenientes; el historial conserva las actualizaciones.</p>
              </div>
            </div>
            <form
              className="admin-order-shipment-form"
              key={formKey}
              onChange={(event) => {
                const form = event.currentTarget
                const mode = (form.elements.namedItem('estimateMode') as HTMLSelectElement | null)?.value
                const startInput = form.elements.namedItem('estimatedDeliveryStart')
                const endInput = form.elements.namedItem('estimatedDeliveryEnd')
                if (
                  mode === 'range' &&
                  startInput instanceof HTMLInputElement &&
                  endInput instanceof HTMLInputElement &&
                  startInput.value &&
                  endInput.value &&
                  !isDateRangeOrdered(startInput.value, endInput.value)
                ) {
                  setShipmentFeedback({
                    kind: 'error',
                    message: 'La fecha “Desde” debe ser igual o anterior a “Hasta”.',
                  })
                  return
                }
                setShipmentFeedback((current) => current?.kind === 'error' ? null : current)
              }}
              onSubmit={(event) => onShipmentSave(event, order.id, setShipmentFeedback)}
            >
              <label>
                Tipo de envío
                <select
                  name="shipmentType"
                  value={shipmentType}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    if (value !== 'local' && value !== 'international') return
                    setShipmentType(value)
                    setShipmentStage((current) => normalizeShipmentStageForType(current, value))
                  }}
                >
                  <option value="local">Local</option>
                  <option value="international">Internacional</option>
                </select>
              </label>
              <label>
                Etapa actual
                <select
                  name="shipmentStage"
                  value={shipmentStage}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    if (isShipmentStageForType(value, shipmentType)) setShipmentStage(value)
                  }}
                >
                  {stageOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label className="admin-order-form-full">
                Fecha estimada de entrega
                <select
                  name="estimateMode"
                  value={estimateMode}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    if (value === 'none' || value === 'range' || value === 'today' || value === 'date') {
                      setEstimateMode(value)
                    }
                  }}
                >
                  <option value="none">Sin fecha estimada</option>
                  <option value="range">Entre dos fechas</option>
                  <option value="today">Llega hoy</option>
                  <option value="date">Un día específico</option>
                </select>
              </label>
              {estimateMode === 'range' ? (
                <>
                  <label>
                    Desde
                    <input
                      name="estimatedDeliveryStart"
                      type="date"
                      value={rangeStart}
                      onChange={(event) => updateRangeDate('start', event.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Hasta
                    <input
                      name="estimatedDeliveryEnd"
                      type="date"
                      value={rangeEnd}
                      onChange={(event) => updateRangeDate('end', event.target.value)}
                      required
                    />
                  </label>
                </>
              ) : estimateMode === 'date' ? (
                <label className="admin-order-form-full">
                  Día estimado de entrega
                  <input
                    name="estimatedDeliveryDate"
                    type="date"
                    value={singleDate}
                    onChange={(event) => setSingleDate(event.target.value)}
                    required
                  />
                </label>
              ) : estimateMode === 'today' ? (
                <p className="admin-order-estimate-hint admin-order-form-full">
                  La fecha se guardará como hoy ({new Intl.DateTimeFormat('es-AR', {
                    dateStyle: 'long',
                    timeZone: 'UTC',
                  }).format(new Date(`${getArgentinaDateInputValue()}T12:00:00Z`))}).
                </p>
              ) : (
                <p className="admin-order-estimate-hint admin-order-form-full">
                  Al guardar, se quitará cualquier fecha estimada guardada. Podés informar una cuando la tengas.
                </p>
              )}
              <label className="admin-order-form-full">
                Novedad visible para el cliente
                <input name="shipmentStageDetail" defaultValue={order.shipmentStageDetail ?? ''} maxLength={240} placeholder="Ej.: Tu paquete ya salió de aduana." />
              </label>
              <label>
                Correo / transportista
                <input name="trackingCarrier" defaultValue={order.trackingCarrier ?? ''} maxLength={80} placeholder="Correo Argentino, Andreani…" />
              </label>
              <label>
                Código de seguimiento
                <input name="trackingCode" defaultValue={order.trackingCode ?? ''} maxLength={80} />
              </label>
              <label className="admin-order-form-full">
                Enlace de seguimiento
                <input name="trackingUrl" type="url" defaultValue={order.trackingUrl ?? ''} placeholder="https://…" />
              </label>
              {shipmentFeedback && (
                <p
                  className={`admin-shipment-feedback admin-shipment-feedback-${shipmentFeedback.kind} admin-order-form-full`}
                  role={shipmentFeedback.kind === 'error' ? 'alert' : 'status'}
                >
                  {shipmentFeedback.message}
                </p>
              )}
              <button className="admin-order-action admin-order-form-full" type="submit" disabled={shipmentBusy}>
                {shipmentBusy ? 'Guardando cambio…' : 'Guardar estado y seguimiento'}
              </button>
            </form>
          </section>

          <details
            className="admin-order-detail-card admin-order-detail-messages"
            onToggle={(event) => setMessagesOpen(event.currentTarget.open)}
          >
            <summary><span>05</span> Mensajes con el cliente</summary>
            {messagesOpen && <OrderMessages user={user} orderId={order.id} isAdmin />}
          </details>
        </>
      )}
    </section>
  )
}
