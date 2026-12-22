import VolunteerDashboard from './VolunteerDashboard';

// NGOs and NGO Volunteers receive/acknowledge SOS alerts the same way,
// so the NGO dashboard reuses the same component (kept as a distinct route
// per the role-based access requirement).
const NgoDashboard = VolunteerDashboard;

export default NgoDashboard;
