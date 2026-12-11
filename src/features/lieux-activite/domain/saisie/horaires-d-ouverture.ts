const defaultOpeningHours = {
  am: { startTime: null, endTime: null, isOpen: false },
  pm: { startTime: null, endTime: null, isOpen: false },
}

export const horairesVides = {
  Mo: defaultOpeningHours,
  Tu: defaultOpeningHours,
  We: defaultOpeningHours,
  Th: defaultOpeningHours,
  Fr: defaultOpeningHours,
  Sa: defaultOpeningHours,
  Su: defaultOpeningHours,
}

export const appendComment = (
  osmOpeningHours: string,
  comment: string | null,
) =>
  [
    osmOpeningHours,
    ...((comment?.length ?? 0) > 1
      ? [`"${comment?.replaceAll('"', "'")}"`]
      : []),
  ].join(' ')
