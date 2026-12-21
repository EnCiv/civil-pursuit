const { Mongo } = require('@enciv/mongo-collections')

describe('Mongo test URI sentinels', () => {
  it('uses the sentinels and fails before connecting when no valid test URI is supplied', async () => {
    expect(process.env.MONGODB_URI).toBe('thisMustNoBeUsed')
    expect(global.__MONGO_URI__).toBe('thisMustBeSet')

    await expect(Mongo.connect()).rejects.toThrow(/Invalid scheme/)
    await expect(Mongo.connect(global.__MONGO_URI__)).rejects.toThrow(/Invalid scheme/)
  })
})
