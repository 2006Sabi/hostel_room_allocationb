import Room from "../models/Room.js";

const DISTANCE_THRESHOLD = 50; // km

/**
 * Sorts an array of applications based on User data and student year:
 *
 * For First-Year Students:
 * 1. Special Category check
 * 2. 12th Percentage (descending - higher percentage priority)
 * 3. Distance (descending - further distance priority)
 *
 * For Second Year and Above:
 * 1. Special Category check
 * 2. Year (ascending - lower year priority)
 * 3. CGPA (descending - higher CGPA priority)
 * 4. Distance (descending - further distance priority)
 */
export const sortApplications = (applications) => {
  return applications.sort((a, b) => {
    // 1. Special Category check
    const aHasSpecial = a.specialCategory && a.specialCategory !== "None";
    const bHasSpecial = b.specialCategory && b.specialCategory !== "None";

    if (aHasSpecial && !bHasSpecial) return -1;
    if (!aHasSpecial && bHasSpecial) return 1;

    const userA = a.studentId;
    const userB = b.studentId;

    // 2. Year Priority (Ascending - Lower year gets priority)
    if (userB.year !== userA.year) {
      return userA.year - userB.year;
    }

    // 3. For First-Year Students: Sort by 12th Percentage
    if (userA.year === 1) {
      const twelfthA = a.twelfthPercentage ?? userA.twelfthPercentage ?? 0;
      const twelfthB = b.twelfthPercentage ?? userB.twelfthPercentage ?? 0;

      if (twelfthB !== twelfthA) {
        return twelfthB - twelfthA; // Higher percentage gets priority
      }
    } else {
      // For Second Year and Above: Sort by CGPA
      const cgpaA = userA.CGPA ?? 0;
      const cgpaB = userB.CGPA ?? 0;

      if (cgpaB !== cgpaA) {
        return cgpaB - cgpaA; // Higher CGPA gets priority
      }
    }

    // 4. Distance Priority - Use application.distance if available, fallback to user.distance
    const distA = a.distance ?? userA.distance ?? 0;
    const distB = b.distance ?? userB.distance ?? 0;
    return distB - distA;
  });
};

/**
 * Groups students within threshold distance and same room preference.
 */
export const groupNearbyStudents = (applications) => {
  if (!applications || applications.length === 0) return [];

  const sorted = sortApplications([...applications]);
  const groups = [];
  let currentGroup = [];

  for (let i = 0; i < sorted.length; i++) {
    const app = sorted[i];

    if (currentGroup.length === 0) {
      currentGroup.push(app);
    } else {
      const prevApp = currentGroup[currentGroup.length - 1];
      const distDiff = Math.abs(
        (app.distance ?? app.studentId.distance ?? 0) -
          (prevApp.distance ?? prevApp.studentId.distance ?? 0),
      );

      const samePref =
        app.preferences.block === prevApp.preferences.block &&
        app.preferences.type === prevApp.preferences.type;

      if (distDiff <= DISTANCE_THRESHOLD && samePref) {
        currentGroup.push(app);
      } else {
        groups.push(currentGroup);
        currentGroup = [app];
      }
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup);

  return groups;
};

/**
 * Automatically allocates a room for a given application or group of applications based on preferences.
 * Returns the allocated Room ID or null if none available.
 */
export const allocateRoom = async (applicationOrGroup) => {
  const isGroup = Array.isArray(applicationOrGroup);
  const applications = isGroup ? applicationOrGroup : [applicationOrGroup];
  const groupSize = applications.length;

  if (groupSize === 0) return null;

  const { block, type } = applications[0].preferences;

  // Use a $match and then $project to check capacity for the group
  let query = {
    block: block,
    $expr: { $lte: [{ $add: ["$occupied", groupSize] }, "$capacity"] },
  };

  if (type !== "Any") {
    query.type = type;
  }

  // Find a matching room that has capacity for the whole group
  const availableRoom = await Room.findOne(query);

  if (availableRoom) {
    availableRoom.occupied += groupSize;
    await availableRoom.save();
    return availableRoom._id;
  }

  // Fallback: If it's a group and no room fits all, try smaller groups (optional)
  // For now, if no room fits the full group, we return null so the controller can handle it.
  return null;
};
