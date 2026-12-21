# Test Database Safety Plan

**Status:** Implemented in Jest configuration and pursuit model tests  
**Scope:** `civil-pursuit` and `civil-server` test setup; no source changes to `@enciv/mongo-collections`

## Problem

Some civil-pursuit model tests clear an entire collection before each test:

- `app/models/__tests__/ranks.js` drops `ranks`.
- `app/models/__tests__/dturns.js` deletes all `dturns`.
- `app/models/__tests__/invite-log.test.js` deletes all `invite_logs`.
- `app/models/__tests__/jsforms.js` deletes all `jsforms`.

Before the fix, these tests connected with `Mongo.connect(global.__MONGO_URI__)`. The Jest configs no longer enable the preset that provided `global.__MONGO_URI__`; when it was undefined, `@enciv/mongo-collections` defaulted the connection URI to `MONGODB_URI` or `mongodb://localhost:27017`. A test run with `MONGODB_URI` set to a shared database could therefore clear that collection. With no environment variable, the same tests could still connect to a local MongoDB instance.

This explains how `ranks` could become empty while other collections remain intact: the ranks model test drops only that collection. The package version updates did not themselves add a collection-reset operation; the risk is the combination of collection-clearing tests and a missing test-database URI.

The other reviewed civil-pursuit tests that clear collections create a `MongoMemoryServer` and connect to its URI. The civil-server user model test also uses an explicit `MongoMemoryServer`; its `User.deleteMany({})` cleanup is isolated to that in-memory database.

## Implemented Safeguards

### 1. Make every database test explicitly isolated

The four civil-pursuit model tests listed above now create a `MongoMemoryServer` in `beforeAll`, connect using `MemoryServer.getUri()`, and stop it after disconnecting in `afterAll`. They no longer rely on `global.__MONGO_URI__`.

Collection cleanup remains within those tests, but now targets only their memory databases. Other reviewed cleanup tests already use `MongoMemoryServer`.

### 2. Set fail-safe sentinels in Jest

Each Jest config in civil-pursuit and civil-server replaces its process's `MONGODB_URI` with `'thisMustNotBeUsed'` and sets the Jest global `__MONGO_URI__` to `'thisMustBeSet'`. This overrides inherited values only in the Jest process; it does not change the developer's parent shell or a later `npm run dev`.

No `NODE_ENV` change is part of this safeguard. The sentinel values are invalid MongoDB URIs, which the existing MongoDB driver rejects before making a connection. A focused pursuit test verifies that Jest supplies both sentinels and that `Mongo.connect()` rejects both the environment sentinel and the `global.__MONGO_URI__` sentinel. Tests passing a `MongoMemoryServer` URI explicitly continue to work.

The pursuit Jest configs also map `@enciv/mongo-collections` to the root installed copy. This makes pursuit tests and the locally linked `civil-server` share one `Mongo` singleton; otherwise each copy has separate connection state, and server models can lack initialized collection methods.

No files in the `mongo-collections` repository or changes to its package version are required.

## Validation Plan

1. The pursuit guard and four model test files passed: 5 suites, 18 tests, with a parent `MONGODB_URI` set; Jest saw the sentinel and the parent value remained unchanged.
2. The civil-server user model test passed: 1 suite, 12 tests, with a parent `MONGODB_URI` set.
3. The full pursuit suite passed with the parent `MONGODB_URI` set: 50 suites passed, 310 tests passed, 1 skipped.
4. The civil-server `jest-db.config.js` run is blocked by its existing reference to missing `node_modules/jest-enzyme/lib/index.js`; no test ran under that config.

## Acceptance Criteria

- The focused test confirms that the current connector rejects missing-URI fallback and sentinel URI calls before connecting.
- Collection-clearing model tests use an isolated memory database.
- Jest sentinel overrides do not change the parent shell environment.
- No source changes are made to `@enciv/mongo-collections`.
