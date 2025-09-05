import Ably from 'ably'

let ably: Ably.Realtime | null = null

export const getAblyClient = () => {
  if (!ably) {
    ably = new Ably.Realtime({
      key: process.env.NEXT_PUBLIC_ABLY_API_KEY || process.env.ABLY_API_KEY,
      clientId: typeof window !== 'undefined' ? 
        `client-${Math.random().toString(36).substr(2, 9)}` : 
        undefined,
    })
  }
  return ably
}

export const getAblyChannel = (channelName: string) => {
  const client = getAblyClient()
  return client.channels.get(channelName)
}

export type MessageData = {
  id: string
  content: string
  userId: string
  userName: string
  userImage?: string
  chatRoomId: string
  createdAt: string
}

