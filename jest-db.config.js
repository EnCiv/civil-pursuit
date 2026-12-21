// Keep tests from falling back to an application's or local MongoDB database.
process.env.MONGODB_URI = 'thisMustNoBeUsed'

module.exports = {
  globals: {
    __MONGO_URI__: 'thisMustBeSet',
  },
  testTimeout: 5000000,
  setupFilesAfterEnv: ['<rootDir>/jest-test-setup.js'],
}
