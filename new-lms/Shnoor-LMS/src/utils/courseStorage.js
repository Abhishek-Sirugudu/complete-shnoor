// ✅ FIX: Export as a constant (Named Export) to match the import in StudentCourses.jsx
export const courseStorage = {
    getAllCourses: () => [
        {
            id: 1,
            title: "Java Full Stack Development",
            instructor: "Dr. Smith",
            thumbnail: "https://placehold.co/600x400?text=Java+Full+Stack",
            category: "Development",
            rating: 4.8,
            duration: "12 Weeks",
            modules: [1, 2, 3, 4]
        },
        {
            id: 2,
            title: "React & Redux Masterclass",
            instructor: "Sarah Connors",
            thumbnail: "https://placehold.co/600x400?text=React+Masterclass",
            category: "Frontend",
            rating: 4.9,
            duration: "8 Weeks",
            modules: [1, 2, 3]
        },
        {
            id: 3,
            title: "Data Structures & Algorithms",
            instructor: "Prof. Alan Turing",
            thumbnail: "https://placehold.co/600x400?text=DSA+Java",
            category: "Computer Science",
            rating: 4.7,
            duration: "10 Weeks",
            modules: [1, 2, 3, 4, 5]
        },
        {
            id: 4,
            title: "Python for Data Science",
            instructor: "Andrew Ng",
            thumbnail: "https://placehold.co/600x400?text=Python+Data+Science",
            category: "Data Science",
            rating: 4.6,
            duration: "14 Weeks",
            modules: [1, 2]
        }
    ],

    getCourseById: (id) => {
        // Mock data lookup (since we aren't using a real courses DB yet)
        const allCourses = courseStorage.getAllCourses();
        return allCourses.find(c => c.id === parseInt(id));
    }
};