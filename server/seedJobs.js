
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Job from "./models/Job.js";

dotenv.config();

// 25 sample companies
const companies = [
  "TechNova Solutions",
  "PixelCraft Technologies",
  "CodeBridge Systems",
  "InnoSoft Technologies",
  "WebSphere Labs",
  "DataWave Technologies",
  "NextGen Digital",
  "BrightCode Technologies",
  "CloudMatrix Solutions",
  "FutureTech Systems",
  "InnovateX Labs",
  "DigitalEdge Technologies",
  "SmartByte Solutions",
  "Nexora Technologies",
  "QuantumSoft",
  "BluePeak Technologies",
  "Vertex Solutions",
  "CodeFusion Labs",
  "AlphaTech Systems",
  "CyberNest Technologies",
  "TechOrbit Solutions",
  "DevSphere Technologies",
  "Skyline Digital",
  "Apex Software Labs",
  "InfinityTech Solutions",
];

// Different job locations and work modes
const locations = [
  "Bengaluru (On-site)",
  "Hyderabad (Hybrid)",
  "Pune (On-site)",
  "Mumbai (Hybrid)",
  "Delhi (On-site)",
  "Bhubaneswar (On-site)",
  "Chennai (Hybrid)",
  "Kolkata (On-site)",
  "Noida (Hybrid)",
  "Gurugram (On-site)",
  "Remote - India",
  "Remote - India",
  "Remote - India",
];

// Available job types
const jobTypes = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
];

const experienceLevels = [
  "Fresher",
  "Beginner",
  "Intermediate",
  "Advanced",
];

// 20 different job profiles with separate skill sets
const jobProfiles = [
  {
    title: "MERN Stack Developer",
    salary: "₹3 - 6 LPA",
    skills: [
      "MongoDB",
      "Express.js",
      "React",
      "Node.js",
      "JavaScript",
      "REST API",
    ],
    description:
      "Develop full-stack web applications using MongoDB, Express.js, React and Node.js.",
    responsibilities: [
      "Build full-stack web applications",
      "Develop REST APIs",
      "Manage MongoDB databases",
      "Create responsive React interfaces",
    ],
    qualifications: [
      "Understanding of MERN stack",
      "JavaScript fundamentals",
      "Basic knowledge of REST APIs",
    ],
  },
  {
    title: "Frontend Developer",
    salary: "₹3 - 5 LPA",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Redux",
      "Responsive Design",
    ],
    description:
      "Build modern, responsive and interactive user interfaces for web applications.",
    responsibilities: [
      "Develop reusable UI components",
      "Create responsive web pages",
      "Integrate frontend APIs",
      "Improve website performance",
    ],
    qualifications: [
      "HTML and CSS knowledge",
      "JavaScript fundamentals",
      "React fundamentals",
    ],
  },
  {
    title: "React Developer",
    salary: "₹3 - 6 LPA",
    skills: [
      "React",
      "JavaScript",
      "JSX",
      "Redux Toolkit",
      "React Router",
      "API Integration",
    ],
    description:
      "Develop interactive frontend applications using React and modern JavaScript tools.",
    responsibilities: [
      "Build React components",
      "Manage application state",
      "Integrate REST APIs",
      "Maintain frontend code",
    ],
    qualifications: [
      "React fundamentals",
      "JavaScript ES6",
      "Understanding of component-based development",
    ],
  },
  {
    title: "Node.js Developer",
    salary: "₹3 - 6 LPA",
    skills: [
      "Node.js",
      "Express.js",
      "MongoDB",
      "JavaScript",
      "REST API",
      "JWT",
    ],
    description:
      "Build backend applications and scalable APIs using Node.js and Express.",
    responsibilities: [
      "Develop backend APIs",
      "Implement authentication",
      "Manage database operations",
      "Optimize server performance",
    ],
    qualifications: [
      "Node.js knowledge",
      "Express.js fundamentals",
      "MongoDB basics",
    ],
  },
  {
    title: "Java Developer",
    salary: "₹3 - 7 LPA",
    skills: [
      "Java",
      "OOP",
      "Spring Boot",
      "Hibernate",
      "SQL",
      "Maven",
    ],
    description:
      "Develop enterprise applications using Java and Spring Boot technologies.",
    responsibilities: [
      "Write Java applications",
      "Develop backend services",
      "Integrate databases",
      "Write unit tests",
    ],
    qualifications: [
      "Core Java knowledge",
      "Object-oriented programming",
      "Basic SQL knowledge",
    ],
  },
  {
    title: "Python Developer",
    salary: "₹3 - 6 LPA",
    skills: [
      "Python",
      "Django",
      "Flask",
      "SQL",
      "REST API",
      "Git",
    ],
    description:
      "Build backend applications, automation tools and APIs using Python.",
    responsibilities: [
      "Develop Python applications",
      "Build backend APIs",
      "Work with databases",
      "Write reusable code",
    ],
    qualifications: [
      "Python programming fundamentals",
      "Basic database knowledge",
      "Understanding of APIs",
    ],
  },
  {
    title: "Full Stack Developer",
    salary: "₹4 - 8 LPA",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Node.js",
      "MongoDB",
    ],
    description:
      "Develop complete web applications across frontend and backend technologies.",
    responsibilities: [
      "Develop frontend interfaces",
      "Create backend services",
      "Connect databases",
      "Deploy web applications",
    ],
    qualifications: [
      "Frontend development knowledge",
      "Backend development fundamentals",
      "Database understanding",
    ],
  },
  {
    title: "UI/UX Designer",
    salary: "₹3 - 6 LPA",
    skills: [
      "Figma",
      "Wireframing",
      "Prototyping",
      "User Research",
      "UI Design",
      "UX Design",
    ],
    description:
      "Design user-friendly digital products and create engaging user experiences.",
    responsibilities: [
      "Create wireframes",
      "Design application interfaces",
      "Build interactive prototypes",
      "Conduct user research",
    ],
    qualifications: [
      "Figma knowledge",
      "Understanding of design principles",
      "Portfolio of design projects",
    ],
  },
  {
    title: "Data Analyst",
    salary: "₹3 - 7 LPA",
    skills: [
      "Python",
      "SQL",
      "Excel",
      "Power BI",
      "Data Visualization",
      "Statistics",
    ],
    description:
      "Analyze business data and create meaningful reports and dashboards.",
    responsibilities: [
      "Analyze datasets",
      "Create dashboards",
      "Prepare reports",
      "Identify business trends",
    ],
    qualifications: [
      "SQL fundamentals",
      "Excel knowledge",
      "Basic statistics",
    ],
  },
  {
    title: "Data Scientist",
    salary: "₹4 - 9 LPA",
    skills: [
      "Python",
      "Machine Learning",
      "Pandas",
      "NumPy",
      "Statistics",
      "Scikit-learn",
    ],
    description:
      "Use statistical analysis and machine learning to solve business problems.",
    responsibilities: [
      "Analyze large datasets",
      "Build predictive models",
      "Perform data preprocessing",
      "Communicate analytical findings",
    ],
    qualifications: [
      "Python programming",
      "Statistics knowledge",
      "Machine learning fundamentals",
    ],
  },
  {
    title: "AI/ML Engineer",
    salary: "₹4 - 10 LPA",
    skills: [
      "Python",
      "Machine Learning",
      "Deep Learning",
      "TensorFlow",
      "PyTorch",
      "NLP",
    ],
    description:
      "Develop and deploy artificial intelligence and machine learning solutions.",
    responsibilities: [
      "Build ML models",
      "Train machine learning algorithms",
      "Develop AI applications",
      "Evaluate model performance",
    ],
    qualifications: [
      "Python programming",
      "Machine learning knowledge",
      "Understanding of mathematics and statistics",
    ],
  },
  {
    title: "DevOps Engineer",
    salary: "₹4 - 9 LPA",
    skills: [
      "Linux",
      "Docker",
      "Kubernetes",
      "Jenkins",
      "AWS",
      "CI/CD",
    ],
    description:
      "Automate development workflows and maintain reliable deployment infrastructure.",
    responsibilities: [
      "Maintain CI/CD pipelines",
      "Manage cloud infrastructure",
      "Automate deployments",
      "Monitor application systems",
    ],
    qualifications: [
      "Linux fundamentals",
      "Docker knowledge",
      "Basic cloud computing knowledge",
    ],
  },
  {
    title: "Cloud Engineer",
    salary: "₹4 - 9 LPA",
    skills: [
      "AWS",
      "Azure",
      "Google Cloud",
      "Linux",
      "Networking",
      "Docker",
    ],
    description:
      "Build, deploy and maintain scalable cloud infrastructure.",
    responsibilities: [
      "Manage cloud services",
      "Configure cloud infrastructure",
      "Monitor system performance",
      "Improve cloud security",
    ],
    qualifications: [
      "Cloud computing fundamentals",
      "Networking knowledge",
      "Linux basics",
    ],
  },
  {
    title: "Cybersecurity Analyst",
    salary: "₹3 - 8 LPA",
    skills: [
      "Network Security",
      "Ethical Hacking",
      "Linux",
      "Wireshark",
      "SIEM",
      "Python",
    ],
    description:
      "Identify security threats and help protect applications and infrastructure.",
    responsibilities: [
      "Monitor security events",
      "Analyze vulnerabilities",
      "Investigate security incidents",
      "Prepare security reports",
    ],
    qualifications: [
      "Networking fundamentals",
      "Linux knowledge",
      "Security fundamentals",
    ],
  },
  {
    title: "Android Developer",
    salary: "₹3 - 7 LPA",
    skills: [
      "Kotlin",
      "Java",
      "Android Studio",
      "Jetpack Compose",
      "Firebase",
      "REST API",
    ],
    description:
      "Build and maintain Android mobile applications.",
    responsibilities: [
      "Develop Android applications",
      "Integrate backend APIs",
      "Fix application bugs",
      "Improve mobile performance",
    ],
    qualifications: [
      "Kotlin or Java knowledge",
      "Android development fundamentals",
      "Understanding of APIs",
    ],
  },
  {
    title: "Flutter Developer",
    salary: "₹3 - 7 LPA",
    skills: [
      "Flutter",
      "Dart",
      "Firebase",
      "REST API",
      "Provider",
      "Git",
    ],
    description:
      "Build cross-platform mobile applications using Flutter.",
    responsibilities: [
      "Develop Flutter applications",
      "Create reusable widgets",
      "Integrate APIs",
      "Test mobile applications",
    ],
    qualifications: [
      "Dart programming",
      "Flutter fundamentals",
      "Mobile development basics",
    ],
  },
  {
    title: "Software Tester",
    salary: "₹2.5 - 5 LPA",
    skills: [
      "Manual Testing",
      "Selenium",
      "Java",
      "Test Cases",
      "JIRA",
      "API Testing",
    ],
    description:
      "Test software applications and identify defects before release.",
    responsibilities: [
      "Prepare test cases",
      "Perform manual testing",
      "Report software bugs",
      "Verify application functionality",
    ],
    qualifications: [
      "Software testing fundamentals",
      "Knowledge of test cases",
      "Basic programming knowledge",
    ],
  },
  {
    title: "Automation Test Engineer",
    salary: "₹3 - 7 LPA",
    skills: [
      "Selenium",
      "Java",
      "Cypress",
      "Playwright",
      "API Testing",
      "Jenkins",
    ],
    description:
      "Develop automated testing frameworks for web applications.",
    responsibilities: [
      "Create automation scripts",
      "Maintain test frameworks",
      "Run regression tests",
      "Report testing results",
    ],
    qualifications: [
      "Automation testing knowledge",
      "Java or JavaScript fundamentals",
      "Testing concepts",
    ],
  },
  {
    title: "C++ Developer",
    salary: "₹3 - 7 LPA",
    skills: [
      "C++",
      "OOP",
      "Data Structures",
      "Algorithms",
      "STL",
      "Problem Solving",
    ],
    description:
      "Develop efficient software applications using C++ and modern programming concepts.",
    responsibilities: [
      "Write optimized C++ code",
      "Implement algorithms",
      "Debug software applications",
      "Improve application performance",
    ],
    qualifications: [
      "C++ programming knowledge",
      "Data structures fundamentals",
      "Object-oriented programming",
    ],
  },
  {
    title: "Database Developer",
    salary: "₹3 - 7 LPA",
    skills: [
      "SQL",
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Database Design",
      "Query Optimization",
    ],
    description:
      "Design, maintain and optimize databases for business applications.",
    responsibilities: [
      "Design database schemas",
      "Write SQL queries",
      "Optimize database performance",
      "Maintain data integrity",
    ],
    qualifications: [
      "SQL knowledge",
      "Database concepts",
      "Understanding of indexing",
    ],
  },
];

// Generate 500 unique sample jobs
const generateJobs = () => {
  const generatedJobs = [];

  jobProfiles.forEach((profile, profileIndex) => {
    companies.forEach((company, companyIndex) => {
      const locationIndex =
        (profileIndex + companyIndex) % locations.length;

      const jobTypeIndex =
        (profileIndex + companyIndex) % jobTypes.length;

      const experienceIndex =
        (profileIndex * 2 + companyIndex) % experienceLevels.length;

      generatedJobs.push({
        title: profile.title,
        company,
        location: locations[locationIndex],
        jobType: jobTypes[jobTypeIndex],
        experienceLevel: experienceLevels[experienceIndex],
        salary: profile.salary,
        description: profile.description,
        requiredSkills: profile.skills,
        responsibilities: profile.responsibilities,
        qualifications: profile.qualifications,
        applyLink: "",
        isActive: true,
      });
    });
  });

  return generatedJobs;
};

const seedJobs = async () => {
  try {
    await connectDB();

    const jobs = generateJobs();

    const operations = jobs.map((job) => ({
      updateOne: {
        filter: {
          title: job.title,
          company: job.company,
        },
        update: {
          $setOnInsert: job,
        },
        upsert: true,
      },
    }));

    const result = await Job.bulkWrite(operations, {
      ordered: false,
    });

    console.log("-----------------------------------");
    console.log("CareerPilot AI Job Seeding Complete");
    console.log("-----------------------------------");
    console.log(`Generated jobs: ${jobs.length}`);
    console.log(`New jobs inserted: ${result.upsertedCount}`);
    console.log(`Existing jobs preserved: ${jobs.length - result.upsertedCount}`);
    console.log("-----------------------------------");

    const totalJobs = await Job.countDocuments();

    console.log(`Total jobs in database: ${totalJobs}`);
  } catch (error) {
    console.error("Job seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedJobs();
