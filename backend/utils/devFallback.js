const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Check whether MongoDB has an active connection.
 * @returns {boolean}
 */
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Allow in-memory fallback only in non-production when MongoDB is disconnected.
 * @returns {boolean}
 */
const isDevFallbackActive = () =>
  !isDbConnected() && process.env.NODE_ENV !== 'production';

// Pre-seeded development test account (password: Test@1234)
const users = new Map();
const seededId = 'dev-test-user-1';
users.set(seededId, {
  _id: seededId,
  id: seededId,
  name: 'Aman Singh',
  email: 'test@prepai.com',
  passwordHash: bcrypt.hashSync('Test@1234', 10),
  role: 'Student',
  dob: '2003-01-01',
  phone: '9876543210',
  gender: 'Male',
  userType: 'College Student',
  domain: 'Engineering',
  course: 'B.Tech/B.E.',
  courseSpecialization: 'Computer Science and Engineering',
  courseDuration: { start: '2022', end: '2026' },
  college: 'PrepAI Demo Institute',
  year: 'Final Year',
  address: 'Jhansi, Uttar Pradesh',
  department: 'Computer Science',
  image: null,
  createdAt: new Date(),
});

const interviews = [];
const assessments = [];
const codingResults = [];

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
};

const findUserByEmail = (email) => {
  const normalized = (email || '').trim().toLowerCase();
  for (const user of users.values()) {
    if (user.email.toLowerCase() === normalized) return user;
  }
  return null;
};

const findUserById = (id) => users.get(id) || null;

const createUser = async ({ name, email, password }) => {
  const existing = findUserByEmail(email);
  if (existing) {
    throw new Error('Duplicate field value entered');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }
  const id = `dev-user-${Date.now()}`;
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    _id: id,
    id,
    name: name || 'User',
    email: email.trim().toLowerCase(),
    passwordHash,
    role: 'Student',
    dob: '',
    phone: '',
    gender: '',
    userType: '',
    domain: '',
    course: '',
    courseSpecialization: '',
    courseDuration: { start: '', end: '' },
    college: '',
    year: '',
    address: '',
    department: '',
    image: null,
    createdAt: new Date(),
  };
  users.set(id, newUser);
  return newUser;
};

const updateUser = (id, updates) => {
  const user = users.get(id);
  if (!user) return null;
  Object.assign(user, updates);
  return user;
};

const matchPassword = async (enteredPassword, user) =>
  bcrypt.compare(enteredPassword, user.passwordHash);

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });

const addInterview = (data) => {
  const doc = {
    _id: `dev-int-${Date.now()}`,
    completedAt: new Date(),
    createdAt: new Date(),
    ...data,
  };
  interviews.unshift(doc);
  return doc;
};

const getInterviews = (userId) => interviews.filter((i) => i.user === userId);
const getInterviewById = (id) => interviews.find((i) => i._id === id) || null;

const addAssessment = (data) => {
  const doc = {
    _id: `dev-ass-${Date.now()}`,
    completedAt: new Date(),
    createdAt: new Date(),
    ...data,
  };
  assessments.unshift(doc);
  return doc;
};

const getAssessments = (userId) => assessments.filter((a) => a.user === userId);

const addCoding = (data) => {
  const doc = {
    _id: `dev-code-${Date.now()}`,
    completedAt: new Date(),
    createdAt: new Date(),
    ...data,
  };
  codingResults.unshift(doc);
  return doc;
};

const getCodingResults = (userId) => codingResults.filter((c) => c.user === userId);

module.exports = {
  isDbConnected,
  isDevFallbackActive,
  sanitizeUser,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  matchPassword,
  signToken,
  addInterview,
  getInterviews,
  getInterviewById,
  addAssessment,
  getAssessments,
  addCoding,
  getCodingResults,
};
