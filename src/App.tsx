import { useState, useEffect, type ChangeEvent, type FormEvent } from "react"
type Book = {
  id: number | null
  title: string
  author: string
  price: string
  image: string
}
export default function App() {
  // Load from localStorage (safe parsing)
  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem("books")
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [form, setForm] = useState<Book>({
    id: null,
    title: "",
    author: "",
    price: "",
    image: "",
  })
  const [isEditing, setIsEditing] = useState(false)
  // Save to localStorage whenever books change
  useEffect(() => {
    localStorage.setItem("books", JSON.stringify(books))
  }, [books])
  // Handle input change
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }
  // Handle image upload
  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    // Optional: limit size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("Image too large (max 2MB)")
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setForm({ ...form, image: reader.result as string })
    }
    reader.readAsDataURL(file)
  }
  // Add or Update book
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.title || !form.author) {
      alert("Title and Author required")
      return
    }
    if (isEditing) {
      setBooks(books.map((b) => (b.id === form.id ? form : b)))
      setIsEditing(false)
    } else {
      setBooks([...books, { ...form, id: Date.now() }])
    }
    resetForm()
  }
  // Edit
  const handleEdit = (book: Book) => {
    setForm(book)
    setIsEditing(true)
  }
  // Delete
  const handleDelete = (id: number | null) => {
    setBooks(books.filter((b) => b.id !== id))
  }
  // Reset form
  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      author: "",
      price: "",
      image: "",
    })
  }
  // Clear all data
  const clearAll = () => {
    if (!window.confirm("Delete all books?")) return
    localStorage.removeItem("books")
    setBooks([])
  }
  return (
    <div className="mx-auto mt-6 max-w-5xl px-4">
      <h2 className="mb-6 text-center text-2xl font-bold">📚 Book Store CRUD</h2>
      {/* CLEAR BUTTON */}
      <div className="mb-2 flex justify-end">
        <button className="rounded bg-gray-900 px-3 py-1 text-sm text-white hover:bg-gray-700"
          onClick={clearAll}>
          Clear All
        </button>
      </div>
      {/* FORM */}
      <form onSubmit={handleSubmit} className="mb-6 rounded-lg border border-gray-200 bg-white
p-4 shadow-md">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
          <div className="md:col-span-3">
            <input
              type="text"
              name="title"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="Book Title"
              value={form.title}
              onChange={handleChange}
            />
          </div>
          <div className="md:col-span-3">
            <input
              type="text"
              name="author"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="Author"
              value={form.author}
              onChange={handleChange}
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="number"
              name="price"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="Price"
              value={form.price}
              onChange={handleChange}
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="file"
              className="w-full rounded border border-gray-300 px-3 py-2"
              onChange={handleImage}
            />
          </div>
          <div className="md:col-span-2">
            <button className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue700">
              {isEditing ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </form>
      {/* BOOKS */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {books.length === 0 && (
          <p className="col-span-full text-center text-gray-500">No books yet</p>
        )}
        {books.map((book) => (
          <div key={book.id}>
            <div className="h-full rounded-lg border border-gray-200 bg-white shadow-md">
              {book.image && (
                <img
                  src={book.image}
                  className="h-52 w-full rounded-t-lg object-cover"
                />
              )}
              <div className="p-4">
                <h5 className="text-lg font-semibold">{book.title}</h5>
                <p className="mb-1">Author: {book.author}</p>
                <p className="font-semibold text-green-600">${book.price}</p>
                <div className="flex justify-between">
                  <button
                    className="rounded bg-yellow-400 px-3 py-1 text-sm hover:bg-yellow-500"
                    onClick={() => handleEdit(book)}
                  >
                    Edit
                  </button>
                  <button
                    className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                    onClick={() => handleDelete(book.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>)
}