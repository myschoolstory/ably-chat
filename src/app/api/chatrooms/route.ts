import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get chat rooms where user is a member
    const userChatRooms = await prisma.userChatRoom.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        chatRoom: {
          include: {
            _count: {
              select: {
                users: true,
                messages: true
              }
            }
          }
        }
      },
      orderBy: {
        chatRoom: {
          updatedAt: 'desc'
        }
      }
    })

    const chatRooms = userChatRooms.map(ucr => ucr.chatRoom)
    return NextResponse.json(chatRooms)
  } catch (error) {
    console.error('Error fetching chat rooms:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, isPrivate } = await request.json()

    if (!name) {
      return NextResponse.json({ error: 'Chat room name is required' }, { status: 400 })
    }

    // Create the chat room
    const chatRoom = await prisma.chatRoom.create({
      data: {
        name,
        description,
        isPrivate: isPrivate || false,
        creatorId: session.user.id
      }
    })

    // Add creator as a member
    await prisma.userChatRoom.create({
      data: {
        userId: session.user.id,
        chatRoomId: chatRoom.id
      }
    })

    return NextResponse.json(chatRoom)
  } catch (error) {
    console.error('Error creating chat room:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

