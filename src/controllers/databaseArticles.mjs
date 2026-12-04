import { ObjectId } from 'mongodb'

function handleDatabaseError(error, res) {
  console.error('[DATABASE] Article write operation failed')

  if (error?.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate document conflict'
    })
  }

  return res.status(503).json({
    error: 'Database unavailable',
    warning: 'Write outcome may be uncertain. Check the database before retrying.'
  })
}

export async function insertArticle(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .insertOne(req.validatedArticle)

    if (!result.acknowledged || !result.insertedId) {
      throw new Error('Insert was not acknowledged')
    }

    return res.status(201).json({
      acknowledged: result.acknowledged,
      insertedId: result.insertedId.toString()
    })
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

export async function insertArticles(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .insertMany(req.validatedArticles, { ordered: true })

    if (!result.acknowledged ||
        result.insertedCount !== req.validatedArticles.length) {
      throw new Error('Batch insert was not fully acknowledged')
    }

    return res.status(201).json({
      acknowledged: result.acknowledged,
      insertedCount: result.insertedCount,
      insertedIds: Object.values(result.insertedIds)
        .map(id => id.toString())
    })
  } catch (error) {
    // A failed ordered batch may already contain committed documents.
    // Never retry automatically or expose internal database error details.
    console.error('[DATABASE] Article batch insertion failed')

    const duplicate = error?.code === 11000

    return res.status(duplicate ? 409 : 503).json({
      error: duplicate
        ? 'Duplicate document conflict'
        : 'Database unavailable',
      warning: 'Some documents may have been inserted. Check the database before retrying.'
    })
  }
}

function sendUpdateResult(result, res, singleDocument) {
  if (!result.acknowledged) {
    throw new Error('Update was not acknowledged')
  }

  if (singleDocument && result.matchedCount === 0) {
    return res.status(404).json({
      error: 'Article not found'
    })
  }

  return res.status(200).json({
    acknowledged: result.acknowledged,
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount
  })
}

export async function updateDatabaseArticle(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .updateOne(
        { _id: req.databaseId },
        { $set: req.validatedUpdate },
        { upsert: false }
      )

    return sendUpdateResult(result, res, true)
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

export async function updateDatabaseArticles(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .updateMany(
        req.validatedFilter,
        { $set: req.validatedUpdate },
        { upsert: false }
      )

    return sendUpdateResult(result, res, false)
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

export async function replaceDatabaseArticle(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .replaceOne(
        { _id: req.databaseId },
        req.validatedArticle,
        { upsert: false }
      )

    return sendUpdateResult(result, res, true)
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

function sendDeleteResult(result, res, singleDocument) {
  if (!result.acknowledged) {
    throw new Error('Deletion was not acknowledged')
  }

  if (singleDocument && result.deletedCount === 0) {
    return res.status(404).json({
      error: 'Article not found'
    })
  }

  return res.status(200).json({
    acknowledged: result.acknowledged,
    deletedCount: result.deletedCount
  })
}

export async function deleteDatabaseArticle(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .deleteOne({ _id: req.databaseId })

    return sendDeleteResult(result, res, true)
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

export async function deleteDatabaseArticles(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const result = await database.collection('articles')
      .deleteMany(req.validatedFilter)

    return sendDeleteResult(result, res, false)
  } catch (error) {
    return handleDatabaseError(error, res)
  }
}

const SEARCH_LIMIT = 100

export async function searchDatabaseArticles(req, res) {
  const database = req.app.locals.database

  if (!database) {
    return res.status(503).json({
      error: 'Database unavailable'
    })
  }

  try {
    const records = await database.collection('articles')
      .find(req.validatedFilter, {
        sort: { _id: 1 },
        projection: req.validatedProjection
      })
      .limit(SEARCH_LIMIT)
      .toArray()

    // Return only selected fields with safe scalar values.
    const documents = records.map(record => {
      const document = {}

      for (const field of req.selectedFields) {
        if (!Object.hasOwn(record, field)) continue

        const value = record[field]

        if (field === '_id') {
          if (value instanceof ObjectId) {
            document[field] = value.toHexString()
          } else if (
            typeof value === 'string' &&
            /^[a-fA-F0-9]{24}$/.test(value)
          ) {
            document[field] = value
          }

          continue
        }

        if (typeof value === 'string') {
          document[field] = value
        }
      }

      return document
    })

    return res.status(200).json({
      count: documents.length,
      documents
    })
  } catch {
    console.error('[DATABASE] Article search failed')

    return res.status(503).json({
      error: 'Database unavailable'
    })
  }
}
