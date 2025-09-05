'use client'

import { useEffect, useState, useCallback } from 'react'
import { getAblyChannel, MessageData } from '@/lib/ably'
import type { Types } from 'ably'

export const useAbly = (channelName: string) => {
  const [messages, setMessages] = useState<MessageData[]>([])
  const [connectionState, setConnectionState] = useState<string>('connecting')
  const [channel, setChannel] = useState<Types.RealtimeChannelCallbacks | null>(null)

  useEffect(() => {
    const ablyChannel = getAblyChannel(channelName)
    setChannel(ablyChannel)

    // Subscribe to connection state changes
    ablyChannel.connection.on('connected', () => {
      setConnectionState('connected')
    })

    ablyChannel.connection.on('disconnected', () => {
      setConnectionState('disconnected')
    })

    ablyChannel.connection.on('failed', () => {
      setConnectionState('failed')
    })

    // Subscribe to messages
    const messageHandler = (message: Types.Message) => {
      const messageData = message.data as MessageData
      setMessages(prev => [...prev, messageData])
    }

    ablyChannel.subscribe('message', messageHandler)

    return () => {
      ablyChannel.unsubscribe('message', messageHandler)
      ablyChannel.connection.off()
    }
  }, [channelName])

  const sendMessage = useCallback(async (messageData: MessageData) => {
    if (channel) {
      await channel.publish('message', messageData)
    }
  }, [channel])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    sendMessage,
    clearMessages,
    connectionState,
    isConnected: connectionState === 'connected'
  }
}

