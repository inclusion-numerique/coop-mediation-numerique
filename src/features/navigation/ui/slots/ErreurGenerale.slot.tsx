import { projectTitle } from '@/configuration/projet'

export const ErreurGenerale = () => (
  <>
    <title>{`Erreur inattendue | ${projectTitle()}`}</title>
    <main
      role="main"
      style={{
        fontFamily: 'Marianne, arial, sans-serif',
        lineHeight: 1.5,
        margin: '4rem auto',
        maxWidth: '40rem',
        padding: '0 1rem',
      }}
    >
      <h1>Erreur inattendue</h1>
      <p>
        Désolé, le service rencontre un problème, nous travaillons pour le
        résoudre le plus rapidement possible.
      </p>
      <p>Essayez de rafraîchir la page ou bien réessayez plus tard.</p>
      <p>
        <a href="/">Revenir à la page d’accueil</a>
      </p>
    </main>
  </>
)
