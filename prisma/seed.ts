import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create test users
  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
    }
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob Smith',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    }
  })

  // Create test chat rooms
  const generalRoom = await prisma.chatRoom.upsert({
    where: { id: 'general-room' },
    update: {},
    create: {
      id: 'general-room',
      name: 'General',
      description: 'General discussion for everyone',
      isPrivate: false,
      creatorId: user1.id
    }
  })

  const techRoom = await prisma.chatRoom.upsert({
    where: { id: 'tech-room' },
    update: {},
    create: {
      id: 'tech-room',
      name: 'Tech Talk',
      description: 'Discuss technology and programming',
      isPrivate: false,
      creatorId: user2.id
    }
  })

  // Add users to chat rooms
  await prisma.userChatRoom.upsert({
    where: {
      userId_chatRoomId: {
        userId: user1.id,
        chatRoomId: generalRoom.id
      }
    },
    update: {},
    create: {
      userId: user1.id,
      chatRoomId: generalRoom.id
    }
  })

  await prisma.userChatRoom.upsert({
    where: {
      userId_chatRoomId: {
        userId: user2.id,
        chatRoomId: generalRoom.id
      }
    },
    update: {},
    create: {
      userId: user2.id,
      chatRoomId: generalRoom.id
    }
  })

  await prisma.userChatRoom.upsert({
    where: {
      userId_chatRoomId: {
        userId: user1.id,
        chatRoomId: techRoom.id
      }
    },
    update: {},
    create: {
      userId: user1.id,
      chatRoomId: techRoom.id
    }
  })

  await prisma.userChatRoom.upsert({
    where: {
      userId_chatRoomId: {
        userId: user2.id,
        chatRoomId: techRoom.id
      }
    },
    update: {},
    create: {
      userId: user2.id,
      chatRoomId: techRoom.id
    }
  })

  // Create some test messages
  await prisma.message.create({
    data: {
      content: 'Welcome to the general chat room! 👋',
      userId: user1.id,
      chatRoomId: generalRoom.id
    }
  })

  await prisma.message.create({
    data: {
      content: 'Thanks Alice! Great to be here.',
      userId: user2.id,
      chatRoomId: generalRoom.id
    }
  })

  await prisma.message.create({
    data: {
      content: 'What technologies are you all working with these days?',
      userId: user1.id,
      chatRoomId: techRoom.id
    }
  })

  await prisma.message.create({
    data: {
      content: 'I\'ve been diving deep into Next.js and Prisma lately. Really enjoying the developer experience!',
      userId: user2.id,
      chatRoomId: techRoom.id
    }
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

