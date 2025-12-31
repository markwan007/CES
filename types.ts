
export interface Exhibitor {
  id: string;
  company_name: string;
  booth_number: string;
  official_email: string;
  contact_person: string;
  whatsapp?: string;
  website?: string;
  is_claimed: boolean;
  
  // Security & Verification
  isVerified?: boolean;       // True if domains matched automatically or admin approved
  verificationProof?: string; // Stored input if manual review was triggered
  claimedAt?: number;         // Timestamp
  
  // Array of selected tag IDs from the constant list
  tags: string[];
}

export type VisitorRole = 'media' | 'distributor' | 'service' | null;

export type ViewState = 
  | 'home' 
  | 'visitor-select' 
  | 'visitor-feed' 
  | 'exhibitor-search' 
  | 'exhibitor-claim'
  | 'exhibitor-dashboard'
  | 'saved';
