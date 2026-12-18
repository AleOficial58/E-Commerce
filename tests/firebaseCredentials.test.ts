import assert from 'node:assert/strict'
import test from 'node:test'
import { parseFirebaseServiceAccountJson } from '../server/firebaseCredentials.ts'

const serviceAccount = JSON.stringify({
  project_id: 'lumina-dev',
  client_email: 'firebase-adminsdk@example.iam.gserviceaccount.com',
  private_key: 'private-key',
})

test('parses a Firebase service account JSON into Firebase Admin credentials', () => {
  assert.deepEqual(parseFirebaseServiceAccountJson(serviceAccount, 'lumina-dev'), {
    projectId: 'lumina-dev',
    clientEmail: 'firebase-adminsdk@example.iam.gserviceaccount.com',
    privateKey: 'private-key',
  })
})

test('rejects invalid service account JSON and missing required fields', () => {
  assert.throws(
    () => parseFirebaseServiceAccountJson('{'),
    /FIREBASE_SERVICE_ACCOUNT_JSON debe contener JSON valido/,
  )
  assert.throws(
    () => parseFirebaseServiceAccountJson(JSON.stringify({ project_id: 'lumina-dev' })),
    /debe incluir project_id, client_email y private_key/,
  )
})

test('rejects a service account from a different Firebase project', () => {
  assert.throws(
    () => parseFirebaseServiceAccountJson(serviceAccount, 'lumina-production'),
    /no coincide con FIREBASE_PROJECT_ID/,
  )
})
