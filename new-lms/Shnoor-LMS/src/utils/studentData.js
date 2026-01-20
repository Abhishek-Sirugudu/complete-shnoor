export const studentData = {
    currentUser: {
        uid: 'student_001',
        name: 'John Doe',
        email: 'student@example.com',
        xp: 1200,
        rank: 5,
        streak: 12
    },
    certificates: [],
    exams: [],
    chats: [],
    instructors: [
        { id: 'inst_001', name: 'Prof. John Smith' },
        { id: 'inst_002', name: 'Brad Traversy' }
    ],
    practiceChallenges: [
        {
            id: 'prac_1',
            title: 'Reverse a String',
            difficulty: 'Easy',
            status: 'Unsolved',
            type: 'coding',
            text: 'Write a function that takes a string as input and returns the string reversed.',
            starterCode: 'function reverseString(str) {\n  // Your code here\n}',
            testCases: [
                { input: '"hello"', output: '"olleh"', isPublic: true },
                { input: '"OpenAI"', output: '"IAnepO"', isPublic: true }
            ],
            marks: 10
        },
        {
            id: 'prac_2',
            title: 'FizzBuzz',
            difficulty: 'Medium',
            status: 'Solved',
            type: 'coding',
            text: 'Write a function that returns "Fizz" for multiples of 3, "Buzz" for multiples of 5, and "FizzBuzz" for multiples of both.',
            starterCode: 'function fizzBuzz(n) {\n  // Your code here\n}',
            testCases: [
                { input: '3', output: '"Fizz"', isPublic: true },
                { input: '5', output: '"Buzz"', isPublic: true },
                { input: '15', output: '"FizzBuzz"', isPublic: true }
            ],
            marks: 20
        },
        {
            id: 'prac_3',
            title: 'Two Sum',
            difficulty: 'Hard',
            status: 'Unsolved',
            type: 'coding',
            text: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
            starterCode: 'function twoSum(nums, target) {\n  // Your code here\n}',
            testCases: [
                { input: '[2,7,11,15], 9', output: '[0,1]', isPublic: true }
            ],
            marks: 30
        }
    ]
};

export const getStudentData = () => {
    const saved = localStorage.getItem('shnoor_student_data');
    if (!saved) return studentData;

    try {
        const parsed = JSON.parse(saved);
        const merged = { ...studentData, ...parsed };

        if (!merged.practiceChallenges || merged.practiceChallenges.length === 0) {
            merged.practiceChallenges = studentData.practiceChallenges;
        }
        return merged;
    } catch (e) {
        console.error("Error parsing student data", e);
        return studentData;
    }
};

export const saveStudentData = (data) => {
    localStorage.setItem('shnoor_student_data', JSON.stringify(data));
};