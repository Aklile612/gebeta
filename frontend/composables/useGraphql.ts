// One place for Hasura requests. Every page used to carry its own copy of this.
//
// NOTE: the admin secret below ships to every visitor's browser, which gives
// anyone full read/write access to the database. It should be replaced with
// role-based permissions in Hasura (anonymous / user roles) and a JWT from the
// Go backend. It is kept here unchanged only so the redesign doesn't alter
// behaviour.
const HASURA_ADMIN_SECRET = '5zghjagw4B9BsAy7grRxTOxrtrL6o5ivzSSPuXpwW4z1AXyS5hN3xo06T4HEBllw'

export function useGraphql() {
  const config = useRuntimeConfig()
  const url = (config.public?.graphqlUrl as string) || 'https://gebeta-app.hasura.app/v1/graphql'

  return async function gql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-hasura-admin-secret': HASURA_ADMIN_SECRET,
      },
      body: JSON.stringify({ query, variables }),
    })
    const json = await res.json()
    if (json.errors) throw new Error(json.errors?.[0]?.message || 'Request failed')
    return json.data as T
  }
}

export function averageRating(recipe: any): number {
  const r = recipe?.recipe_ratings_aggregate?.aggregate?.avg?.rating
  return r ? Number(r) : 0
}
