import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { createClient } from '@supabase/supabase-js'
import {
  findBlockingAutomations,
  loadDemoAccount,
  planReset,
  runReset,
  setupDemo,
} from '../src/lib/demo/account.ts'
import { parseClinic } from '../src/lib/demo/clinic.ts'

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Falta la variable ${name} en .env.local.`)
  return value
}

async function confirmed(accountName: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await rl.question(`Para continuar, escriba el nombre de la cuenta (${accountName}): `)
    return answer.trim() === accountName.trim()
  } finally {
    rl.close()
  }
}

async function main(): Promise<number> {
  const [command, file = 'demo/clinica.json'] = process.argv.slice(2)
  if (command !== 'cargar' && command !== 'reiniciar') {
    console.error('Uso: npm run demo:cargar -- [archivo.json]   o   npm run demo:reiniciar')
    return 2
  }

  const clinic = command === 'cargar' ? parseClinic(readFileSync(file, 'utf8')) : null
  const db = createClient(requiredEnv('NEXT_PUBLIC_SUPABASE_URL'), requiredEnv('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const account = await loadDemoAccount(db, requiredEnv('DEMO_ACCOUNT_ID'))

  if (clinic) {
    console.log(`Se cargarán los datos de "${clinic.nombre}" en la cuenta "${account.name}".`)
    console.log('Esto cambia el nombre de la cuenta y las instrucciones del bot, y activa las respuestas automáticas.')
    if (!(await confirmed(account.name))) {
      console.log('Cancelado. No se cambió nada.')
      return 0
    }
    await setupDemo(db, account, clinic)
    const blocking = await findBlockingAutomations(db, account.id)
    if (blocking.length > 0) {
      console.warn(`Atención: la IA no responderá mientras sigan activas estas automatizaciones: ${blocking.join(', ')}.`)
    }
    console.log('Listo. La demo ya responde con los datos nuevos.')
    return 0
  }

  const plan = await planReset(db, account)
  console.log(`Cuenta: "${account.name}"`)
  console.log(`Se borrarán ${plan.contactIds.length} contactos de prueba con sus chats y solicitudes de cita.`)
  console.log(`Se conservarán ${plan.keptProspects} contactos con la etiqueta Prospecto. Esto no se puede deshacer.`)
  if (plan.contactIds.length === 0) return 0
  if (!(await confirmed(account.name))) {
    console.log('Cancelado. No se borró nada.')
    return 0
  }
  await runReset(db, account, plan)
  console.log('Listo. La demo quedó limpia.')
  return 0
}

main().then(
  (code) => {
    process.exitCode = code
  },
  (err: unknown) => {
    console.error(err instanceof Error ? err.message : 'No se pudo completar.')
    process.exitCode = 1
  },
)
