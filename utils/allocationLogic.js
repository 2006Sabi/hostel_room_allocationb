import Room from '../models/Room.js';

/**
 * Sorts an array of applications based on User data:
 * 1. Year (descending - higher year priority)
 * 2. CGPA (descending - higher CGPA priority)
 * 3. Distance (descending - further distance priority)
 */
export const sortApplications = (applications) => {
    return applications.sort((a, b) => {
        // 1. Special Category check
        const aHasSpecial = a.specialCategory && a.specialCategory !== 'None';
        const bHasSpecial = b.specialCategory && b.specialCategory !== 'None';

        if (aHasSpecial && !bHasSpecial) return -1; // a comes first
        if (!aHasSpecial && bHasSpecial) return 1;  // b comes first

        // If both have special category, or neither do, proceed to normal priority checks:
        const userA = a.studentId;
        const userB = b.studentId;

        // 2. Year Priority
        if (userB.year !== userA.year) {
            return userB.year - userA.year;
        }

        // 3. CGPA Priority
        if (userB.CGPA !== userA.CGPA) {
            return userB.CGPA - userA.CGPA;
        }

        // 4. Distance Priority
        return userB.distance - userA.distance;
    });
};

/**
 * Automatically allocates a room for a given application based on preferences.
 * Returns the allocated Room ID or null if none available.
 */
export const allocateRoom = async (application) => {
    const { block, type, sharing } = application.preferences;

    // Build the query dynamically based on whether type/sharing are specific or "Any"
    let query = {
        block: block,
        $expr: { $lt: ['$occupied', '$capacity'] }
    };

    if (type !== 'Any') {
        query.type = type;
    }
    // Note: If the Room schema doesn't specifically have a sharing field yet, we shouldn't query it. Wait, checking Room.js... it doesn't have a sharing field currently.
    // I will check the Room schema and adjust its capacity and type first before enforcing sharing. Let's just use the strict type and block for now.

    // Find a matching room that has capacity
    const availableRoom = await Room.findOne(query);

    if (availableRoom) {
        availableRoom.occupied += 1;
        await availableRoom.save();
        return availableRoom._id;
    }

    return null; // Rooms full for this preference
};
