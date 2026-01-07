
import { Complaint, User, RecoveredVehicle } from './types';

// Extended User type locally for credentials
export interface AuthenticatedUser extends User {
  password?: string;
}

export const OFFICIAL_HELPLINE = "1800-123-SAFE"; // Mock Helpline

export const INITIAL_USERS: AuthenticatedUser[] = [
  { 
    id: 'u1', 
    name: 'Rahul Sharma', 
    role: 'Citizen', 
    phone: '9876543210', 
    email: 'rahul@example.com', 
    aadhaar: '1234-5678-9012' 
  },
  { 
    id: 'p1', 
    name: 'Admin Commander', 
    role: 'Police', 
    phone: '1000000000', 
    email: 'admin@vigilant.gov', 
    stationId: 'admin', 
    password: 'password' 
  }
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'c1',
    userId: 'u1',
    vehicleNumber: 'MH01AB1234',
    engineNumber: 'ENG98765',
    chassisNumber: 'CHS443322',
    type: 'Bike',
    color: 'Red',
    brand: 'Royal Enfield',
    photoUrl: 'https://images.unsplash.com/photo-1558981403-c5f91cbba527?q=80&w=800&auto=format&fit=crop',
    dateOfTheft: '2024-10-15',
    placeOfTheft: 'Andheri West, Mumbai',
    status: 'Under Investigation',
    createdAt: '2024-10-16',
    latitude: 19.1136,
    longitude: 72.8697
  },
  {
    id: 'c2',
    userId: 'u1',
    vehicleNumber: 'MH02XY5678',
    engineNumber: 'ENG11223',
    chassisNumber: 'CHS998877',
    type: 'Car',
    color: 'White',
    brand: 'Maruti Swift',
    photoUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=800&auto=format&fit=crop',
    dateOfTheft: '2024-11-02',
    placeOfTheft: 'Bandra, Mumbai',
    status: 'Pending',
    createdAt: '2024-11-03',
    latitude: 19.0596,
    longitude: 72.8295
  }
];

export const INITIAL_RECOVERED: RecoveredVehicle[] = [
  {
    id: 'r1',
    policeId: 'p1',
    engineNumber: 'ENG55667',
    chassisNumber: 'CHS11223',
    locationFound: 'Thane East',
    photoUrl: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=800&auto=format&fit=crop',
    dateFound: '2024-11-10',
    latitude: 19.2183,
    longitude: 72.9781
  }
];
