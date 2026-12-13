// Forwards read-only GraphQL queries to Hasura. The admin secret stays on the
// server; the browser only ever talks to /api/graphql.
export default defineEventHandler(async (event) => {
  const { hasuraUrl, hasuraAdminSecret } = useRuntimeConfig(event)
  if (!hasuraAdminSecret) {
    throw createError({ statusCode: 500, statusMessage: 'NUXT_HASURA_ADMIN_SECRET is not set' })
  }

  const body = await readBody<{ query?: unknown; variables?: unknown }>(event)
  const query = typeof body?.query === 'string' ? body.query : ''
  if (!query) {
    throw createError({ statusCode: 400, statusMessage: 'Missing query' })
  }
  // The pages only read data, so writes through this route are refused.
  if (/\b(mutation|subscription)\b/i.test(query.replace(/#.*$/gm, ''))) {
    throw createError({ statusCode: 403, statusMessage: 'Only queries are allowed' })
  }

  return await $fetch(hasuraUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-hasura-admin-secret': hasuraAdminSecret },
    body: { query, variables: body?.variables ?? {} },
  })
})
