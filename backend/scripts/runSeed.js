import seedDatabase from './seedDatabase.js'

const runSeeder = async () => {
  await seedDatabase()
  process.exit(0)
}

runSeeder().catch(error => {
  console.error('Seeder error:', error)
  process.exit(1)
})
