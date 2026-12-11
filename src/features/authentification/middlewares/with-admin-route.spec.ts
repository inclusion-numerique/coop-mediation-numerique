import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { RoleDeLaSession } from '../domain/role-de-la-session'
import { creerWithAdminRoute } from './with-admin-route'

const requete = new NextRequest('https://coop.example.fr/administration/export')

describe('withAdminRoute', () => {
  it('laisse passer un administrateur', async () => {
    const withAdminRoute = creerWithAdminRoute(async () => ({
      role: RoleDeLaSession('Admin'),
    }))

    expect(await withAdminRoute({}, requete)).toEqual({ ctx: {} })
  })

  it('refuse un utilisateur qui n’est pas administrateur', async () => {
    const withAdminRoute = creerWithAdminRoute(async () => ({
      role: RoleDeLaSession('User'),
    }))

    expect(await withAdminRoute({}, requete)).toHaveProperty('status', 401)
  })

  it('refuse une requête sans session', async () => {
    const withAdminRoute = creerWithAdminRoute(async () => null)

    expect(await withAdminRoute({}, requete)).toHaveProperty('status', 401)
  })
})
