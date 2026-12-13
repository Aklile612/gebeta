#!/usr/bin/env node
// Seeds Hasura with demo cooks, recipes, ingredients, steps, photos,
// ratings and comments. Safe to run more than once: existing cooks (by
// email) and recipes (by title + cook) are skipped.
//
//   HASURA_URL=https://<project>.hasura.app/v1/graphql \
//   HASURA_ADMIN_SECRET=... \
//   npm run seed
//
// Every seeded cook can log in with the password in SEED_PASSWORD
// (default: pasta1234). Cover photos are in public/photos/.

import bcrypt from 'bcryptjs'

const URL_ = process.env.HASURA_URL
const SECRET = process.env.HASURA_ADMIN_SECRET
const PASSWORD = process.env.SEED_PASSWORD || 'pasta1234'

if (!URL_ || !SECRET) {
  console.error('Set HASURA_URL and HASURA_ADMIN_SECRET first. See the comment at the top of scripts/seed.mjs.')
  process.exit(1)
}

async function gql(query, variables = {}) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-hasura-admin-secret': SECRET },
    body: JSON.stringify({ query, variables }),
  })
  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { throw new Error(`Hasura did not return JSON (HTTP ${res.status}). Is the project running?`) }
  if (json.errors) throw new Error(json.errors.map(e => e.message).join('; '))
  return json.data
}

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

const COOKS = [
  { name: 'Marco Bellini', email: 'marco@example.com' },
  { name: 'Sofia Reyes', email: 'sofia@example.com' },
  { name: 'Hana Kim', email: 'hana@example.com' },
  { name: 'Daniel Okafor', email: 'daniel@example.com' },
]

const RECIPES = [
  {
    cook: 'marco@example.com', image: 'hero', category: 'dinner', difficulty: 'medium', prep: 10, cook_: 15,
    title: 'Spaghetti carbonara',
    description: 'The Roman way: guanciale, egg yolks, pecorino and black pepper. No cream. The trick is taking the pan off the heat.',
    ingredients: [['spaghetti', '400 g'], ['guanciale or pancetta', '150 g, cut into strips'], ['egg yolks', '4'], ['whole egg', '1'], ['pecorino romano, finely grated', '60 g'], ['black pepper', '1 tsp, freshly ground']],
    steps: ['Whisk the yolks, whole egg, pecorino and most of the pepper into a thick paste.', 'Render the guanciale in a dry pan over medium heat until crisp at the edges. Turn off the heat.', 'Cook the spaghetti in lightly salted water. Drain, keeping a mug of the water.', 'Tip the pasta into the guanciale pan off the heat, then add the egg mix and a splash of pasta water, tossing fast until glossy.', 'Loosen with more water if needed. Serve with the rest of the pepper.'],
  },
  {
    cook: 'daniel@example.com', image: 'vegs', category: 'lunch', difficulty: 'easy', prep: 15, cook_: 0,
    title: 'Feta and olive salad',
    description: 'Crisp leaves, sweet cherry tomatoes, black olives and big cubes of feta, with fresh mint and a sharp lemon dressing.',
    ingredients: [['mixed salad leaves', '150 g'], ['cherry tomatoes', '200 g, halved'], ['black olives', '80 g'], ['feta', '200 g, cubed'], ['fresh mint', 'a small handful'], ['olive oil', '4 tbsp'], ['lemon juice', '2 tbsp'], ['dried oregano', '1 tsp'], ['salt and pepper', 'to taste']],
    steps: ['Whisk the olive oil, lemon juice, oregano, salt and pepper.', 'Toss the leaves, tomatoes and olives with most of the dressing.', 'Scatter over the feta and mint, then spoon on the rest of the dressing.'],
  },
  {
    cook: 'sofia@example.com', image: 'footer', category: 'dinner', difficulty: 'easy', prep: 5, cook_: 15,
    title: 'Pan-seared salmon with asparagus',
    description: 'A crisp-skinned fillet, asparagus from the same pan, and lemon slices that soften in the butter. Dinner in twenty minutes.',
    ingredients: [['salmon fillets, skin on', '2'], ['asparagus', '1 bunch, ends snapped off'], ['lemon', '1, sliced'], ['butter', '20 g'], ['olive oil', '1 tbsp'], ['garlic', '1 clove, crushed'], ['flaky salt and black pepper', 'to taste']],
    steps: ['Pat the salmon dry and season both sides well.', 'Heat the oil in a frying pan until shimmering. Lay the salmon in skin side down and press for 10 seconds.', 'Cook for 5–6 minutes without moving it, until the skin is crisp, then turn and cook 1–2 minutes more. Lift out.', 'Add the butter, garlic, lemon slices and asparagus to the pan. Toss for 3–4 minutes until the asparagus is bright and just tender.', 'Serve the salmon on the asparagus with the lemon and pan butter spooned over.'],
  },
  {
    cook: 'hana@example.com', image: 'hero2', category: 'dinner', difficulty: 'medium', prep: 15, cook_: 35,
    title: 'White fish on roasted squash and peppers',
    description: 'Roast the vegetables until sticky, then lay the fish on top for the last ten minutes. One tray, lots of colour.',
    ingredients: [['white fish fillets (cod or hake)', '2'], ['butternut squash', '½, peeled and cubed'], ['red pepper', '1, cut into strips'], ['yellow pepper', '1, cut into strips'], ['red onion', '1, cut into wedges'], ['olive oil', '3 tbsp'], ['smoked paprika', '1 tsp'], ['lemon', '1'], ['parsley', 'a handful, chopped']],
    steps: ['Heat the oven to 200 °C.', 'Toss the squash, peppers and onion with 2 tbsp oil, the paprika and salt. Roast for 25 minutes, turning once.', 'Season the fish, rub with the remaining oil and a little lemon zest, and lay it on the vegetables.', 'Roast for another 10 minutes until the fish flakes easily.', 'Squeeze over the lemon and finish with parsley.'],
  },
  {
    cook: 'marco@example.com', image: 'cake1', category: 'dessert', difficulty: 'medium', prep: 25, cook_: 40, paid: true, price: 120,
    title: 'Chocolate fudge cake with berries',
    description: 'Dense, dark and fudgy, with a glossy ganache and fresh berries to cut through the richness. My birthday cake for twenty years.',
    ingredients: [['dark chocolate (70%)', '200 g'], ['butter', '175 g'], ['caster sugar', '200 g'], ['eggs', '4'], ['plain flour', '100 g'], ['cocoa powder', '30 g'], ['double cream', '150 ml'], ['raspberries and strawberries', '250 g'], ['blueberries', 'a handful']],
    steps: ['Heat the oven to 170 °C and line a 20 cm springform tin.', 'Melt 150 g of the chocolate with the butter. Whisk the sugar and eggs until thick, then fold in the chocolate.', 'Sift over the flour and cocoa and fold until just combined. Bake for 35–40 minutes; the middle should still wobble slightly.', 'Cool completely in the tin.', 'Heat the cream, pour over the remaining chocolate, stir until glossy and spread over the cake. Pile the berries on top.'],
  },
]

const COMMENTS = [
  'Made this on Sunday and everyone went back for seconds.',
  'The pasta water tip makes all the difference.',
  'Clear steps, worked first time.',
  'Doubled the lemon and would do it again.',
  'Saving this one. Thank you for sharing!',
]

/* ------------------------------------------------------------------ */
/* run                                                                 */
/* ------------------------------------------------------------------ */

async function ensureCook(c, hash) {
  const found = await gql(`query($email: String!) { users(where: {email: {_eq: $email}}) { id } }`, { email: c.email })
  if (found.users.length) return found.users[0].id
  const made = await gql(
    `mutation($full_name: String!, $email: String!, $password: String!) {
      insert_users_one(object: {full_name: $full_name, email: $email, password: $password}) { id }
    }`,
    { full_name: c.name, email: c.email, password: hash },
  )
  console.log(`  + cook ${c.name}`)
  return made.insert_users_one.id
}

const categoryIds = {}
async function ensureCategory(name) {
  if (categoryIds[name]) return categoryIds[name]
  const found = await gql(`query($name: String!) { categories(where: {name: {_eq: $name}}) { id } }`, { name })
  if (found.categories.length) return (categoryIds[name] = found.categories[0].id)
  const made = await gql(`mutation($name: String!) { insert_categories_one(object: {name: $name}) { id } }`, { name })
  return (categoryIds[name] = made.insert_categories_one.id)
}

async function main() {
  console.log('Seeding cooks…')
  const hash = await bcrypt.hash(PASSWORD, 10)
  const userIds = {}
  for (const c of COOKS) userIds[c.email] = await ensureCook(c, hash)

  console.log('Seeding recipes…')
  let added = 0
  for (const [n, r] of RECIPES.entries()) {
    const userId = userIds[r.cook]
    const exists = await gql(
      `query($title: String!, $uid: uuid!) { recipes(where: {title: {_eq: $title}, user_id: {_eq: $uid}}) { id } }`,
      { title: r.title, uid: userId },
    )
    if (exists.recipes.length) {
      console.log(`  = ${r.title} (already there)`)
      continue
    }
    const categoryId = await ensureCategory(r.category)
    const image = `/photos/${r.image}.jpg`
    const made = await gql(
      `mutation($o: recipes_insert_input!) { insert_recipes_one(object: $o) { id } }`,
      {
        o: {
          title: r.title, description: r.description, featured_image: image, difficulty: r.difficulty,
          prep_time_minutes: r.prep, cook_time_minutes: r.cook_, user_id: userId, category_id: categoryId,
          is_paid: !!r.paid, price: r.price || 0,
        },
      },
    )
    const id = made.insert_recipes_one.id

    await gql(`mutation($o: [ingredients_insert_input!]!) { insert_ingredients(objects: $o) { affected_rows } }`, {
      o: r.ingredients.map(([name, quantity]) => ({ recipe_id: id, name, quantity })),
    })
    await gql(`mutation($o: [recipe_steps_insert_input!]!) { insert_recipe_steps(objects: $o) { affected_rows } }`, {
      o: r.steps.map((description, i) => ({ recipe_id: id, step_number: i + 1, description })),
    })
    await gql(`mutation($o: [recipe_images_insert_input!]!) { insert_recipe_images(objects: $o) { affected_rows } }`, {
      o: [{ recipe_id: id, image_url: image }],
    })

    // the other cooks rate it, and two of them leave a comment
    const others = COOKS.filter(c => c.email !== r.cook)
    for (const [i, c] of others.entries()) {
      await gql(
        `mutation($u: uuid!, $r: uuid!, $rating: Int!) {
          insert_recipe_ratings_one(object: {user_id: $u, recipe_id: $r, rating: $rating},
            on_conflict: {constraint: recipe_ratings_pkey, update_columns: [rating]}) { recipe_id }
        }`,
        { u: userIds[c.email], r: id, rating: 3 + ((n + i) % 3) },
      )
    }
    for (const [i, c] of others.slice(0, 2).entries()) {
      await gql(
        `mutation($u: uuid!, $r: uuid!, $comment: String!) {
          insert_recipe_comments_one(object: {user_id: $u, recipe_id: $r, comment: $comment}) { id }
        }`,
        { u: userIds[c.email], r: id, comment: COMMENTS[(n + i) % COMMENTS.length] },
      )
    }
    added++
    console.log(`  + ${r.title}`)
  }

  console.log(`\nDone. ${added} new recipes. Seeded cooks log in with password "${PASSWORD}".`)
}

main().catch(err => {
  console.error(`\nSeeding stopped: ${err.message}`)
  process.exit(1)
})
