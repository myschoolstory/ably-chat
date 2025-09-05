'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface ChatRoom {
  id: string
  name: string
  description?: string
  isPrivate: boolean
  createdAt: string
  updatedAt: string
  _count: {
    users: number
    messages: number
  }
}

interface ChatRoomListProps {
  selectedChatRoom: string | null
  onSelectChatRoom: (chatRoomId: string) => void
}

export default function ChatRoomList({ selectedChatRoom, onSelectChatRoom }: ChatRoomListProps) {
  const { data: session } = useSession()
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomDescription, setNewRoomDescription] = useState('')

  useEffect(() => {
    fetchChatRooms()
  }, [])

  const fetchChatRooms = async () => {
    try {
      const response = await fetch('/api/chatrooms')
      if (response.ok) {
        const rooms = await response.json()
        setChatRooms(rooms)
        
        // Auto-select first room if none selected
        if (rooms.length > 0 && !selectedChatRoom) {
          onSelectChatRoom(rooms[0].id)
        }
      }
    } catch (error) {
      console.error('Error fetching chat rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const createChatRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRoomName.trim()) return

    try {
      const response = await fetch('/api/chatrooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newRoomName,
          description: newRoomDescription,
          isPrivate: false
        }),
      })

      if (response.ok) {
        const newRoom = await response.json()
        setChatRooms(prev => [newRoom, ...prev])
        setNewRoomName('')
        setNewRoomDescription('')
        setShowCreateForm(false)
        onSelectChatRoom(newRoom.id)
      }
    } catch (error) {
      console.error('Error creating chat room:', error)
    }
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="text-sm text-gray-500">Loading chat rooms...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Chat Rooms</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="text-sm bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-700 transition-colors"
          >
            + New
          </button>
        </div>

        {showCreateForm && (
          <form onSubmit={createChatRoom} className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="Room name"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newRoomDescription}
              onChange={(e) => setNewRoomDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex space-x-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-md text-sm hover:bg-indigo-700 transition-colors"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="flex-1 bg-gray-300 text-gray-700 px-3 py-2 rounded-md text-sm hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {chatRooms.length === 0 ? (
          <div className="p-4 text-sm text-gray-500 text-center">
            No chat rooms yet. Create one to get started!
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {chatRooms.map((room) => (
              <button
                key={room.id}
                onClick={() => onSelectChatRoom(room.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selectedChatRoom === room.id
                    ? 'bg-indigo-100 border-indigo-200'
                    : 'hover:bg-gray-100'
                }`}
              >
                <div className="font-medium text-gray-900">{room.name}</div>
                {room.description && (
                  <div className="text-sm text-gray-500 mt-1">{room.description}</div>
                )}
                <div className="text-xs text-gray-400 mt-2">
                  {room._count.users} members • {room._count.messages} messages
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

