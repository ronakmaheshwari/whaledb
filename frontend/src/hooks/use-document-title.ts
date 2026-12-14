import * as React from "react"

export function useDocumentTitle(title?: string) {
  React.useEffect(() => {
    const previous = document.title
    document.title = title ? `${title} · Whaledb` : "Whaledb · Postgres press"
    return () => {
      document.title = previous
    }
  }, [title])
}
