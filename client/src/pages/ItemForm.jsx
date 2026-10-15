
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'

const defaults = {
  title: '',
  status: 'lost',
  category: 'other',
  location: '',
  description: ''
}

export default function ItemForm() {
  const nav = useNavigate()
  const { id } = useParams()

  const [form, setForm] = useState(defaults)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)

  // If an ID exists, load the item for editing.
  useEffect(() => {
    let cancelled = false

    async function loadItem() {
      if (!id) {
        setForm(defaults)
        setError('')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const response = await api.get(`/items/${id}`)
        const item = response.data.item

        if (!cancelled) {
          setForm({
            title: item.title ?? '',
            status: item.status ?? 'lost',
            category: item.category ?? 'other',
            location: item.location ?? '',
            description: item.description ?? ''
          })
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Failed to load item.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadItem()

    return () => {
      cancelled = true
    }
  }, [id])

  // Keep the form state synchronized with every input.
  function onChange(e) {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // POST for a new report; PATCH for an existing item.
  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      title: form.title,
      status: form.status,
      category: form.category,
      location: form.location,
      description: form.description
    }

    try {
      if (id) {
        await api.patch(`/items/${id}`, payload)
      } else {
        await api.post('/items', payload)
      }

      nav('/items')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save item.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="card">Loading item...</div>
  }

  return (
    <div className="max-w-lg mx-auto card">
      <h1 className="text-xl font-semibold mb-4">
        {id ? 'Edit Item' : 'Report Item'}
      </h1>

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label htmlFor="title" className="block mb-1">
            Title
          </label>
          <input
            id="title"
            className="input w-full"
            name="title"
            type="text"
            value={form.title}
            onChange={onChange}
            placeholder="Black backpack"
            required
          />
        </div>

        <div>
          <label htmlFor="status" className="block mb-1">
            Status
          </label>
          <select
            id="status"
            className="input w-full"
            name="status"
            value={form.status}
            onChange={onChange}
            required
          >
            <option value="lost">Lost</option>
            <option value="found">Found</option>
            <option value="claimed">Claimed</option>
          </select>
        </div>

        <div>
          <label htmlFor="category" className="block mb-1">
            Category
          </label>
          <select
            id="category"
            className="input w-full"
            name="category"
            value={form.category}
            onChange={onChange}
            required
          >
            <option value="electronics">Electronics</option>
            <option value="clothing">Clothing</option>
            <option value="documents">Documents</option>
            <option value="accessories">Accessories</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="location" className="block mb-1">
            Location (optional)
          </label>
          <input
            id="location"
            className="input w-full"
            name="location"
            type="text"
            value={form.location}
            onChange={onChange}
            placeholder="Library 2nd floor"
          />
        </div>

        <div>
          <label htmlFor="description" className="block mb-1">
            Description (optional)
          </label>
          <textarea
            id="description"
            className="input w-full"
            name="description"
            value={form.description}
            onChange={onChange}
            rows={4}
            placeholder="Describe the item..."
          />
        </div>

        {error && (
          <div className="text-red-600 text-sm" role="alert">
            {error}
          </div>
        )}

        <button
          className="btn"
          type="submit"
          disabled={saving}
        >
          {saving ? 'Saving...' : id ? 'Update Item' : 'Report Item'}
        </button>
      </form>
    </div>
  )
}
