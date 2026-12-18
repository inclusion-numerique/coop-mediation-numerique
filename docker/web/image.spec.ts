import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import {
  GenericContainer,
  type StartedTestContainer,
  Wait,
} from 'testcontainers'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const PORT = 8080

const DERRIERE_LA_TERMINAISON_TLS = { 'X-Forwarded-Proto': 'https' }

const environnement = parseEnv(readFileSync('.env', 'utf8'))

const avecLeJournal = (journal: readonly string[]) => (erreur: Error) => {
  throw new Error(
    `${erreur.message}\n--- Journal du conteneur ---\n${journal.join('')}`,
  )
}

describe("Image de l'application", () => {
  const journal: string[] = []
  let conteneur: StartedTestContainer
  let adresse: string

  beforeAll(async () => {
    const image = await GenericContainer.fromDockerfile(
      '.',
      'docker/web/Dockerfile',
    )
      .withBuildkit()
      .build('coop-mediation-numerique-image-test')

    conteneur = await image
      .withEnvironment({
        ...environnement,
        PORT: String(PORT),
        HOSTNAME: '0.0.0.0',
        DATABASE_URL: 'postgresql://localhost/image-test',
        ENTREPOT_DATABASE_URL: '',
        ENTREPOT_BASTION_HOST: '',
        BASE_URL: '',
        DATABASE_CA: '',
        ENTREPOT_DATABASE_CA: '',
      })
      .withExposedPorts(PORT)
      .withWaitStrategy(
        Wait.forHttp('/health', PORT).withHeaders(DERRIERE_LA_TERMINAISON_TLS),
      )
      .withLogConsumer((flux) =>
        flux.on('data', (ligne) => journal.push(String(ligne))),
      )
      .start()
      .catch(avecLeJournal(journal))

    adresse = `http://${conteneur.getHost()}:${conteneur.getMappedPort(PORT)}`
  })

  afterAll(async () => {
    await conteneur?.stop()
  })

  it('répond sur la route de santé', async () => {
    const reponse = await fetch(`${adresse}/health`, {
      headers: DERRIERE_LA_TERMINAISON_TLS,
    })

    expect(await reponse.json()).toMatchObject({ status: 'ok' })
  })

  it('contient le lanceur de jobs', async () => {
    const { exitCode } = await conteneur.exec([
      'test',
      '-f',
      '/app/run-job.cjs',
    ])

    expect(exitCode).toBe(0)
  })
})
