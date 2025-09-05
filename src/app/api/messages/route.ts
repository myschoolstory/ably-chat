import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, chatRoomId } = await request.json()

    if (!content || !chatRoomId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if user is a member of the chat room
    const userChatRoom = await prisma.userChatRoom.findUnique({
      where: {
        userId_chatRoomId: {
          userId: session.user.id,
          chatRoomId: chatRoomId
        }
      }
    })

    if (!userChatRoom) {
      return NextResponse.json({ error: 'Not a member of this chat room' }, { status: 403 })
    }

    // Create the message
    const message = await prisma.message.create({
      data: {
        content,
        userId: session.user.id,
        chatRoomId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      }
    })

    return NextResponse.json(message)
  } catch (error) {
    console.error('Error creating message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const chatRoomId = searchParams.get('chatRoomId')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!chatRoomId) {
      return NextResponse.json({ error: 'Chat room ID required' }, { status: 400 })
    }

    // Check if user is a member of the chat room
    const userChatRoom = await prisma.userChatRoom.findUnique({
      where: {
        userId_chatRoomId: {
          userId: session.user.id,
          chatRoomId: chatRoomId
        }
      }
    })

    if (!userChatRoom) {
      return NextResponse.json({ error: 'Not a member of this chat room' }, { status: 403 })
    }

    // Get messages
    const messages = await prisma.message.findMany({
      where: {
        chatRoomId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      skip: offset
    })

    return NextResponse.json(messages.reverse())
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

