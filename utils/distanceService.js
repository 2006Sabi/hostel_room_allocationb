import axios from 'axios';

/**
 * Utility service for geocoding and distance calculation.
 * Uses OpenCage Geocoding API and Haversine formula for distance.
 */

const HOSTEL_LOCATION = {
    name: 'Coimbatore',
    lat: 11.0168,
    lng: 76.9558
};

/**
 * Calculate distance between two points using Haversine formula.
 * @param {number} lat1 
 * @param {number} lon1 
 * @param {number} lat2 
 * @param {number} lon2 
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
};

/**
 * Get distance from the fixed hostel location to a given city.
 * @param {string} city 
 * @returns {Promise<number>} Distance in kilometers (returns 0 if city not found or same as hostel)
 */
export const getDistanceFromHostel = async (city) => {
    if (!city) return null;
    
    // Quick check for Coimbatore (case insensitive)
    if (city.toLowerCase() === HOSTEL_LOCATION.name.toLowerCase()) return 0;

    try {
        const apiKey = process.env.OPENCAGE_API_KEY;
        if (!apiKey || apiKey === 'your_api_key_here') {
            console.warn('OpenCage API key is missing or placeholder.');
            return null;
        }

        const response = await axios.get(
            `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(city)}&key=${apiKey}`
        );

        if (response.data.results && response.data.results.length > 0) {
            const { lat, lng } = response.data.results[0].geometry;
            return calculateDistance(HOSTEL_LOCATION.lat, HOSTEL_LOCATION.lng, lat, lng);
        }

        return null;
    } catch (error) {
        console.error('Error fetching coordinates from OpenCage:', error.message);
        return null;
    }
};
/**
 * Alias for getDistanceFromHostel to match user's preferred naming.
 * @param {string} city 
 * @returns {Promise<number>} Distance in kilometers
 */
export const getDistanceFromCity = getDistanceFromHostel;
