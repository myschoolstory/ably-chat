'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ChatRoomList from '@/components/chat/ChatRoomList'
import ChatWindow from '@/components/chat/ChatWindow'
import Header from '@/components/layout/Header'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedChatRoom, setSelectedChatRoom] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <ChatRoomList 
            selectedChatRoom={selectedChatRoom}
            onSelectChatRoom={setSelectedChatRoom}
          />
        </div>
        <div className="flex-1 flex flex-col">
          {selectedChatRoom ? (
            <ChatWindow chatRoomId={selectedChatRoom} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">Welcome to Chat App</h2>
                <p>Select a chat room to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

