// HW07 MongoDB workspace. All writes require a Passport session.
(() => {
  'use strict'

  const root = document.querySelector('#database-workspace')
  if (!root) return

  const ROUTE = '/articles/database'
  const get = id => document.getElementById(id)

  const queryForm = get('db-query-form')
  const operationForm = get('db-operation-form')
  const queryFields = get('db-query-fields')
  const operationFields = get('db-operation-fields')
  const operation = get('db-operation')
  const idInput = get('db-document-id')
  const payload = get('db-payload')
  const executeButton = get('db-execute')
  const authButton = get('db-check-auth')
  const authStatus = get('db-auth-status')
  const feedback = get('db-feedback')

  let authenticated = false
  let busy = false

  const article = {
    title: 'CRUD example',
    description: 'Example MongoDB document.',
    category: 'Temporary',
    author: 'HW07 Workspace'
  }

  const operations = {
    insertOne: {
      method: 'POST',
      example: article
    },
    insertMany: {
      method: 'POST',
      suffix: '/many',
      example: [
        article,
        { ...article, title: 'Second CRUD example' }
      ]
    },
    updateOne: {
      method: 'PATCH',
      needsId: true,
      example: { title: 'Updated CRUD example' }
    },
    updateMany: {
      method: 'PATCH',
      suffix: '/many',
      confirm: true,
      example: {
        filter: { category: 'Temporary', author: 'HW07 Workspace' },
        update: { category: 'Updated' }
      }
    },
    replaceOne: {
      method: 'PUT',
      needsId: true,
      confirm: true,
      example: {
        ...article,
        title: 'Replacement example'
      }
    },
    deleteOne: {
      method: 'DELETE',
      needsId: true,
      confirm: true
    },
    deleteMany: {
      method: 'DELETE',
      suffix: '/many',
      confirm: true,
      example: {
        filter: { category: 'Temporary', author: 'HW07 Workspace' }
      }
    }
  }

  function updateControls() {
    queryFields.disabled = busy
    operationFields.disabled = busy
    executeButton.disabled = busy || !authenticated
    authButton.disabled = busy
  }

  function setBusy(value) {
    busy = value
    root.setAttribute('aria-busy', String(value))
    updateControls()
  }

  function loadExample() {
    const config = operations[operation.value]
    const hasBody = config.example !== undefined

    get('db-id-group').hidden = !config.needsId
    idInput.disabled = !config.needsId
    idInput.required = Boolean(config.needsId)

    get('db-payload-group').hidden = !hasBody
    payload.disabled = !hasBody
    payload.required = hasBody
    payload.value = hasBody
      ? JSON.stringify(config.example, null, 2)
      : ''

    get('db-operation-hint').textContent = config.confirm
      ? 'Review the request carefully. Confirmation is required.'
      : 'Review the example and edit the values before execution.'
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(options.headers || {})
      }
    })

    const raw = await response.text()
    let body = null

    if (raw) {
      try {
        body = JSON.parse(raw)
      } catch {
        body = raw
      }
    }

    return { status: response.status, ok: response.ok, body }
  }

  function updateAuth(user) {
    authenticated = Boolean(user)

    authStatus.textContent = authenticated
      ? 'Signed in: ' + user.email
      : 'Not signed in. Queries are public; writes require authentication.'

    updateControls()
  }

  async function checkAuth() {
    if (busy) return
    setBusy(true)

    try {
      const result = await api('/auth/me')
      updateAuth(result.ok ? result.body?.user : null)
    } catch {
      updateAuth(null)
      authStatus.textContent = 'Cannot verify session. Check the local Express server.'
    } finally {
      setBusy(false)
    }
  }

  async function execute(method, path, body) {
    setBusy(true)

    const requestText = method + ' ' + path +
      (body === undefined ? '' : '\n\n' + JSON.stringify(body, null, 2))

    get('db-request').textContent = requestText
    get('db-response').textContent = 'Waiting for server...'
    feedback.textContent = 'Request in progress...'

    try {
      const options = { method }

      if (method !== 'GET') {
        options.headers = {
          'Content-Type': 'application/json',
          'X-Database-Request': 'true'
        }
      }

      if (body !== undefined) {
        options.body = JSON.stringify(body)
      }

      const result = await api(path, options)

      get('db-response').textContent =
        'HTTP ' + result.status + '\n\n' +
        JSON.stringify(result.body, null, 2)

      if (result.status === 401) {
        updateAuth(null)

        authStatus.textContent =
          'Session expired. Please sign in again.'

        feedback.textContent =
          'Session expired. Sign in again before executing a write operation.'

        return
      }

      feedback.textContent = result.ok
        ? method === 'GET'
          ? 'Query completed.'
          : 'Write completed. Refresh the document cards to see changes.'
        : result.body?.warning
          || (method !== 'GET' && result.status >= 500
            ? 'Write outcome may be uncertain. Check the database before retrying.'
            : 'Request failed. Review the HTTP response before retrying.')
    } catch {
      get('db-response').textContent = 'Server unavailable.'

      if (!navigator.onLine) {
        feedback.textContent = method === 'GET'
          ? 'You are offline. Reconnect before running another query.'
          : 'Connection lost. Check the database before retrying the write.'

        return
      }
      feedback.textContent = method === 'GET'
        ? 'Could not complete the query.'
        : 'Write outcome unknown. Refresh the database before retrying.'
    } finally {
      setBusy(false)
    }
  }

  queryForm.addEventListener('submit', async event => {
    event.preventDefault()
    if (busy || !queryForm.reportValidity()) return

    const parameters = new URLSearchParams()

    const inputs = {
      title: 'db-query-title-input',
      category: 'db-query-category',
      author: 'db-query-author',
      fields: 'db-projection'
    }

    for (const [name, id] of Object.entries(inputs)) {
      const value = get(id).value.trim()
      if (value) parameters.set(name, value)
    }

    const query = parameters.toString()
    const path = ROUTE + '/search' + (query ? '?' + query : '')

    await execute('GET', path)
  })

  operationForm.addEventListener('submit', async event => {
    event.preventDefault()

    if (busy || !authenticated || !operationForm.reportValidity()) {
      return
    }

    const config = operations[operation.value]
    let path = ROUTE + (config.suffix || '')
    let body

    if (config.needsId) {
      const id = idInput.value.trim()

      if (!/^[a-fA-F0-9]{24}$/.test(id)) {
        feedback.textContent = 'Enter a valid ObjectId.'
        return
      }

      path += '/' + id
    }

    if (config.example !== undefined) {
      try {
        body = JSON.parse(payload.value)
      } catch {
        feedback.textContent = 'Invalid JSON request body.'
        return
      }
    }

    if (config.confirm && !window.confirm(
      'Execute ' + operation.value + '?\nReview the target and request body first.'
    )) {
      feedback.textContent = 'Operation cancelled.'
      return
    }

    await execute(config.method, path, body)
  })

  operation.addEventListener('change', loadExample)
  get('db-example').addEventListener('click', loadExample)
  authButton.addEventListener('click', checkAuth)
  window.addEventListener('pageshow', event => {
    if (event.persisted) checkAuth()
  })

  loadExample()
  checkAuth()
})()
