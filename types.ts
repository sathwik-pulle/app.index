
export type VehicleType = 'Bike' | 'Car' | 'Auto' | 'Truck' | 'Other';
export type ComplaintStatus = 'Pending' | 'Under Investigation' | 'Vehicle Found' | 'Verified' | 'Withdrawn';

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  engineNumber: string;
  chassisNumber: string;
  type: VehicleType;
  color: string;
  brand: string;
  photoUrl: string;
  rcUrl?: string;
}

export interface Complaint extends Vehicle {
  userId: string;
  dateOfTheft: string;
  placeOfTheft: string;
  status: ComplaintStatus;
  createdAt: string;
  latitude?: number;
  longitude?: number;
  firNumber?: string;
}

export interface RecoveredVehicle {
  id: string;
  policeId: string;
  engineNumber: string;
  chassisNumber: string;
  locationFound: string;
  photoUrl: string;
  dateFound: string;
  latitude: number;
  longitude: number;
  matchedComplaintId?: string;
  matchConfidence?: number;
  matchReasoning?: string;
}

export interface BlacklistedVehicle {
  vehicleNumber: string;
  reason: string;
  flaggedAt: string;
}

export interface User {
  id: string;
  name: string;
  role: 'Citizen' | 'Police';
  aadhaar?: string;
  phone: string;
  email: string;
  stationId?: string;
}

export interface Stats {
  totalComplaints: number;
  recoveredVehicles: number;
  pendingCases: number;
  investigationCases: number;
}
