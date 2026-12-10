import { describe, expect, it } from 'vitest'
import pkg from '../../package.json'
import { LIBRARIES } from './credits'

describe('credits', () => {
  it('lists every dependency of the project', () => {
    const declared = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)]
    const credited = LIBRARIES.map((library) => library.name)
    expect(declared.filter((name) => !credited.includes(name))).toEqual([])
    expect(credited.filter((name) => !declared.includes(name))).toEqual([])
  })

  it('declares the non-commercial licence in package.json', () => {
    expect(pkg.license).toBe('PolyForm-Noncommercial-1.0.0')
  })
})
