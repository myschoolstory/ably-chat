'use client'

import { useEffect, useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useAbly } from '@/hooks/useAbly'
import { MessageData } from '@/lib/ably'
import MessageList from './MessageList'
import MessageInput from './MessageInput'

interface Message {
  id: string
  content: string
  createdAt: string
  user: {
    id: string
    name: string | null
    image: string | null
  }
}

interface ChatWindowProps {
  chatRoomId: string
}

export default function ChatWindow({ chatRoomId }: ChatWindowProps) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const { messages: realtimeMessages, sendMessage, connectionState } = useAbly(`chat-room-${chatRoomId}`)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchMessages()
  }, [chatRoomId])

  useEffect(() => {
    // Merge realtime messages with existing messages
    if (realtimeMessages.length > 0) {
      const newMessages = realtimeMessages.map(msg => ({
        id: msg.id,
        content: msg.content,
        createdAt: msg.createdAt,
        user: {
          id: msg.userId,
          name: msg.userName,
          image: msg.userImage || null
        }
      }))
      
      setMessages(prev => {
        const existingIds = new Set(prev.map(m => m.id))
        const uniqueNewMessages = newMessages.filter(m => !existingIds.has(m.id))
        return [...prev, ...uniqueNewMessages]
      })
    }
  }, [realtimeMessages])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/messages?chatRoomId=${chatRoomId}`)
      if (response.ok) {
        const fetchedMessages = await response.json()
        setMessages(fetchedMessages)
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (content: string) => {
    if (!session?.user || !content.trim()) return

    try {
      // Save to database
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          chatRoomId
        }),
      })

      if (response.ok) {
        const savedMessage = await response.json()
        
        // Send via Ably for real-time updates
        const messageData: MessageData = {
          id: savedMessage.id,
          content: savedMessage.content,
          userId: savedMessage.user.id,
          userName: savedMessage.user.name || 'Anonymous',
          userImage: savedMessage.user.image,
          chatRoomId: chatRoomId,
          createdAt: savedMessage.createdAt
        }
        
        await sendMessage(messageData)
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Chat Room</h3>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionState === 'connected' ? 'bg-green-500' : 
              connectionState === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
            }`}></div>
            <span className="text-sm text-gray-500 capitalize">{connectionState}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading messages...</div>
          </div>
        ) : (
          <MessageList messages={messages} currentUserId={session?.user?.id} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput onSendMessage={handleSendMessage} disabled={connectionState !== 'connected'} />
    </div>
  )
}

