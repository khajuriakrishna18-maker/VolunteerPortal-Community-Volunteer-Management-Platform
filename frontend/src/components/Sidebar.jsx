export default function Sidebar() {
  return (
    <div className="w-64 bg-white border rounded p-4">
      <p className="font-semibold mb-2">Signed in as</p>
      <p className="mb-4">Demo User</p>

      <nav className="space-y-2">
        <a href="/dashboard" className="block px-3 py-2 bg-emerald-50 rounded">
          Dashboard
        </a>
        <a href="/events" className="block px-3 py-2">
          Ongoing Events
        </a>
        <a href="/my-events" className="block px-3 py-2">
          My Events
        </a>
        <a href="/my-created-drives" className="block px-3 py-2">
          My Created Drives
        </a>
        <a href="/create-drive" className="block px-3 py-2">
          Create Drive
        </a>
      </nav>

      <div className="mt-6 text-sm text-gray-500">
        Drives joined: 1 <br />
        Points: 120
      </div>
    </div>
  )
}
