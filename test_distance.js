import dotenv from 'dotenv';
dotenv.config();

import { getDistanceFromHostel } from './utils/distanceService.js';

async function test() {
    const cities = ['Chennai', 'Coimbatore', 'Madurai', 'Salem'];
    console.log('Testing distance from Coimbatore:');
    for (const city of cities) {
        const dist = await getDistanceFromHostel(city);
        console.log(`${city} -> ${dist} km`);
    }
}

test();
