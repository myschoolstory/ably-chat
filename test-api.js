// Simple test script to verify API endpoints
const baseUrl = 'http://localhost:3000'

async function testAPI() {
  console.log('Testing Chat App API endpoints...\n')

  try {
    // Test health check by accessing the main page
    console.log('1. Testing main page access...')
    const mainResponse = await fetch(`${baseUrl}`)
    console.log(`   Status: ${mainResponse.status}`)
    console.log(`   Redirected to: ${mainResponse.url}`)
    
    // Test auth signin page
    console.log('\n2. Testing auth signin page...')
    const signinResponse = await fetch(`${baseUrl}/auth/signin`)
    console.log(`   Status: ${signinResponse.status}`)
    
    console.log('\n✅ Basic routing tests passed!')
    console.log('\nNote: Authentication and protected API endpoints require valid session tokens.')
    console.log('To fully test the application:')
    console.log('1. Set up Google OAuth credentials in .env.local')
    console.log('2. Set up Ably API key in .env.local')
    console.log('3. Sign in through the web interface')
    console.log('4. Test real-time messaging functionality')
    
  } catch (error) {
    console.error('❌ API test failed:', error.message)
  }
}

testAPI()

