import axios from 'axios';

async function testEndpoint() {
    const baseUrl = 'http://localhost:5000/api/auth';
    try {
        console.log('Testing valid city (Madurai):');
        const res1 = await axios.get(`${baseUrl}/distance?city=Madurai`);
        console.log('Response:', res1.data);
    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

testEndpoint();
