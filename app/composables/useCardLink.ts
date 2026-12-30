import { isCardLink } from '~/utils/cardLink'

/** Le routeur accepte tout `/projets/x` : seule une étude publiée (`studies`) est une destination. */
export function useCardLink(studies: () => string[]) {
  const router = useRouter()
  return (href: string) => isCardLink(href, path => path.startsWith('/projets/')
    ? studies().includes(path.slice('/projets/'.length))
    : router.resolve(path).matched.length > 0)
}
