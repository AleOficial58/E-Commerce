import type { ServiceAccount } from 'firebase-admin/app'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(value: Record<string, unknown>, camelCaseKey: string, snakeCaseKey: string) {
  const field = value[camelCaseKey] ?? value[snakeCaseKey]
  return typeof field === 'string' && field.trim() ? field : undefined
}

export function parseFirebaseServiceAccountJson(
  json: string,
  expectedProjectId?: string,
): ServiceAccount {
  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON debe contener JSON valido.')
  }

  if (!isRecord(value)) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON debe contener un objeto de cuenta de servicio.')
  }

  const projectId = readString(value, 'projectId', 'project_id')
  const clientEmail = readString(value, 'clientEmail', 'client_email')
  const privateKey = readString(value, 'privateKey', 'private_key')
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_JSON debe incluir project_id, client_email y private_key.',
    )
  }

  if (expectedProjectId && projectId !== expectedProjectId) {
    throw new Error(
      'La cuenta de servicio FIREBASE_SERVICE_ACCOUNT_JSON no coincide con FIREBASE_PROJECT_ID.',
    )
  }

  return { projectId, clientEmail, privateKey }
}
