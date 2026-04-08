import { groupNearbyStudents } from './utils/allocationLogic.js';

// Mock applications
const apps = [
    {
        _id: '1',
        distance: 450,
        preferences: { block: 'A', type: 'Double' },
        studentId: { name: 'Student A', year: 3, CGPA: 9.0 }
    },
    {
        _id: '2',
        distance: 470, // Nearby Student A
        preferences: { block: 'A', type: 'Double' },
        studentId: { name: 'Student B', year: 3, CGPA: 8.5 }
    },
    {
        _id: '3',
        distance: 50,
        preferences: { block: 'A', type: 'Double' },
        studentId: { name: 'Student C', year: 2, CGPA: 8.0 }
    },
    {
        _id: '4',
        distance: 460, // Nearby Student A and B
        preferences: { block: 'B', type: 'Double' }, // Different block
        studentId: { name: 'Student D', year: 3, CGPA: 8.0 }
    }
];

function testGrouping() {
    console.log('Testing grouping logic...');
    const groups = groupNearbyStudents(apps);
    
    console.log(`Number of groups: ${groups.length}`);
    groups.forEach((group, index) => {
        console.log(`Group ${index + 1}: ${group.map(a => a.studentId.name).join(', ')} (Distances: ${group.map(a => a.distance).join(', ')})`);
    });

    // Expectation:
    // Student C should be first (Year 2 priority over Year 3)
    // Student A, B should be together (dist 450, 470, same preference, Year 3)
    // Student D should be alone (different block)
}

testGrouping();
