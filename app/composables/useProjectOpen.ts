/** Demande d'ouverture d'une fiche : index du projet, et id à refocaliser s'il ne vient pas de sa carte. */
export const useProjectOpen = () => useState<{ i: number, back?: string } | null>('project-open', () => null)
