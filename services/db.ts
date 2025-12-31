import { Exhibitor, VisitorRole } from '../types';

// Updated DB Key to force refresh of schema
const DB_KEY = 'ces_lite_connect_db_v6';

const INITIAL_DATA: Exhibitor[] = [
  {
    id: 'e1',
    company_name: 'NanoTech Dynamics',
    booth_number: '12345',
    official_email: 'contact@nanotech.com',
    contact_person: 'Sarah Jen',
    website: 'https://nanotech.com',
    whatsapp: '15550101',
    is_claimed: true,
    isVerified: true,
    claimedAt: 1714500000,
    tags: ['need_distributor', 'need_investment', 'media_interview', 'media_launch']
  },
  {
    id: 'e2',
    company_name: 'GreenEnergy Flow',
    booth_number: '55210',
    official_email: 'info@greenenergy.com',
    contact_person: 'Mike Ross',
    website: 'https://greenenergy.com',
    is_claimed: false,
    tags: ['need_distributor', 'offer_factory', 'hosting_event', 'need_us_support']
  },
  {
    id: 'e3',
    company_name: 'AudioPure Inc.',
    booth_number: '88901',
    official_email: 'pr@audiopure.com',
    contact_person: 'Jessica Wu',
    whatsapp: '15550199',
    website: 'https://audiopure.com',
    is_claimed: true,
    isVerified: false, // Mocking an unverified claim
    verificationProof: "PR Agency for AudioPure",
    claimedAt: 1714600000,
    tags: ['media_interview', 'media_launch', 'media_sample', 'media_embargo', 'need_retail_buyer', 'need_pr_agency']
  },
  {
    id: 'e4',
    company_name: 'Future Vision AI',
    booth_number: '10101',
    official_email: 'ai@future.com',
    contact_person: 'David Chen',
    website: '',
    is_claimed: false,
    tags: ['need_investment', 'media_interview', 'media_embargo', 'b2b_solution', 'need_us_support']
  },
  {
    id: 'e5',
    company_name: 'Shenzhen Smart MFG',
    booth_number: '77200',
    official_email: 'sales@szsmart.com',
    contact_person: 'Li Wei',
    website: 'https://szsmart.com',
    is_claimed: true,
    isVerified: true,
    claimedAt: 1714550000,
    tags: ['offer_factory', 'need_distributor', 'need_factory']
  }
];

// Initialize DB
const initDB = (): Exhibitor[] => {
  const existing = localStorage.getItem(DB_KEY);
  if (existing) {
    return JSON.parse(existing);
  }
  localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DATA));
  return INITIAL_DATA;
};

export const getExhibitors = (): Exhibitor[] => {
  return initDB();
};

export const searchExhibitors = (query: string): Exhibitor[] => {
  const data = getExhibitors();
  if (!query) return [];
  const lowerQ = query.toLowerCase();
  return data.filter(e => e.company_name.toLowerCase().includes(lowerQ) || e.booth_number.includes(lowerQ));
};

export const getExhibitorById = (id: string): Exhibitor | undefined => {
  const data = getExhibitors();
  return data.find(e => e.id === id);
};

export const updateExhibitor = (updated: Exhibitor): void => {
  const data = getExhibitors();
  const index = data.findIndex(e => e.id === updated.id);
  if (index !== -1) {
    data[index] = updated;
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }
};

export const setExhibitorVerification = (id: string, isVerified: boolean): void => {
  const data = getExhibitors();
  const index = data.findIndex(e => e.id === id);
  if (index !== -1) {
    data[index].isVerified = isVerified;
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }
};

export const claimExhibitor = (id: string, email: string): boolean => {
  // Mock validation logic
  const ex = getExhibitorById(id);
  if (!ex) return false;
  // In real app: verify email domain against website or send magic link
  return true; 
};

export const filterExhibitorsByRole = (role: VisitorRole): Exhibitor[] => {
  const data = getExhibitors();
  if (!role) return [];

  return data.filter(e => {
    const t = e.tags || [];
    if (role === 'media') {
      return t.includes('media_launch') || t.includes('media_interview') || t.includes('media_sample') || t.includes('hosting_event') || t.includes('media_embargo');
    }
    if (role === 'distributor') {
      // Distributor role now acts as "Buyer Sourcing Hub"
      // They are looking for: Distributors, OEM Services, Retail Ready products, B2B solutions
      return t.includes('need_distributor') || t.includes('need_retail_buyer') || t.includes('offer_factory') || t.includes('b2b_solution');
    }
    if (role === 'service') {
      // Service / Investor Hub
      // They are looking for exhibitors who NEED help: Investment, Manufacturing, PR, US Support
      return t.includes('need_investment') || t.includes('need_factory') || t.includes('need_pr_agency') || t.includes('need_us_support');
    }
    return false;
  });
};

export const resetDB = () => {
    localStorage.removeItem(DB_KEY);
    window.location.reload();
}