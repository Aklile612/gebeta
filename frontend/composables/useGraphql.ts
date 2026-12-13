// One place for Hasura requests. Queries go through the server route at
// server/api/graphql.post.ts, which adds the admin secret on the server.
export function useGraphql() {
  return async function gql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const json = await $fetch<{ data?: T; errors?: { message?: string }[] }>('/api/graphql', {
      method: 'POST',
      body: { query, variables },
    })
    if (json.errors) throw new Error(json.errors?.[0]?.message || 'Request failed')
    return json.data as T
  }
}

export function averageRating(recipe: any): number {
  const r = recipe?.recipe_ratings_aggregate?.aggregate?.avg?.rating
  return r ? Number(r) : 0
}
