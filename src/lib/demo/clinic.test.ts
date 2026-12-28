import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { matchesKeywordTrigger } from '@/lib/flows/engine'
import { validateFlowForActivation } from '@/lib/flows/validate'
import { buildClinicPrompt, buildDemoFlows, parseClinic } from './clinic'

const json = readFileSync('demo/clinica.json', 'utf8')
const flows = buildDemoFlows({ ownerId: 'owner-1', prospectTagId: 'tag-1' })
const flowFor = (text: string) =>
  flows.find((f) => matchesKeywordTrigger(text, f.trigger_config))?.name

describe('clinic template', () => {
  it('puts every fact of the shipped template in the prompt', () => {
    const clinic = parseClinic(json)
    const prompt = buildClinicPrompt(clinic)
    for (const s of clinic.servicios) expect(prompt).toContain(`${s.nombre}: ${s.precio}`)
    for (const field of ['nombre', 'horario', 'direccion', 'pagos', 'saludo'] as const) {
      expect(prompt).toContain(clinic[field])
    }
  })

  it('exposes the greeting in the form the bot reads', () => {
    const clinic = parseClinic(json)
    expect(buildClinicPrompt(clinic)).toContain(`\n[[SALUDO: ${clinic.saludo}]]\n`)
    expect(() => parseClinic(JSON.stringify({ ...clinic, saludo: 'Hola\nBuenas' }))).toThrow('saludo')
  })

  it('names what is missing', () => {
    const clinic = JSON.parse(json)
    expect(() => parseClinic(JSON.stringify({ ...clinic, horario: ' ' }))).toThrow('horario')
    expect(() => parseClinic(JSON.stringify({ ...clinic, servicios: [] }))).toThrow('servicio')
    expect(() =>
      parseClinic(JSON.stringify({ ...clinic, servicios: [{ nombre: 'Limpieza', precio: 80 }] })),
    ).toThrow('precio')
  })
})

describe('demo flows', () => {
  it.each(flows)('$name can be activated', (flow) => {
    const issues = validateFlowForActivation(
      {
        ...flow,
        trigger_type: 'keyword',
        trigger_config: { ...flow.trigger_config },
      },
      flow.nodes.map((n) => ({ ...n, config: { ...n.config } })),
    )
    expect(issues.filter((i) => i.severity === 'error')).toEqual([])
  })

  it.each([
    ['QUIERO INFO', 'Demo: QUIERO INFO'],
    ['quiero información', 'Demo: QUIERO INFO'],
    ['quiero información de implantes', undefined],
    ['mi muela no para de sangrar', 'Demo: Emergencia'],
    ['cuanto cuesta una limpieza', undefined],
  ])('"%s" starts %s', (text, expected) => {
    expect(flowFor(text)).toBe(expected)
  })
})
