export type AdminOverview = {
  users: {
    total: number;
    last7Days: number;
    last30Days: number;
    byPersonVerification: Record<string, number>;
    activeLast7Days: number;
    activeLast30Days: number;
    neverLoggedIn: number;
  };
  companies: {
    total: number;
    last7Days: number;
    last30Days: number;
    byStatus: Record<string, number>;
  };
  partnerListings: {
    published: number;
    byStatus: Record<string, number>;
  };
  garage: {
    vehicles: {
      total: number;
      last7Days: number;
      last30Days: number;
    };
    garage: {
      entriesTotal: number;
      last7Days: number;
      last30Days: number;
    };
    saleListings: {
      active: number;
    };
  } | null;
  garageAvailable: boolean;
  recent: {
    users: Array<{
      id: string;
      email: string;
      username: string;
      createdAt: string;
      personVerificationStatus: string;
    }>;
    companies: Array<{
      id: string;
      displayName: string;
      status: string;
      createdAt: string;
      ownerEmail: string | null;
    }>;
  };
};

export type AdminUserRow = {
  id: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  countryCode: string | null;
  createdAt: string;
  personVerificationStatus: string;
  isActive: boolean;
  roles: string[];
  /** Markets of each staff role, e.g. { SUPPORT: ['PL', 'SK'] }. */
  roleMarkets: Record<string, string[]>;
  /**
   * Whether you outrank this user, so you may delete them or change their roles. Sent by
   * user-service; the server refuses these calls anyway when it is false.
   */
  canActOn: boolean;
  companies: Array<{
    id: string;
    displayName: string;
    status: string;
    countryCode: string;
    createdAt: string;
    serviceCategory: string | null;
    partnerListing: {
      id: string;
      slug: string;
      status: string;
      displayName: string;
      city: string;
      regionId: string;
    } | null;
  }>;
};

export type AdminCompanyRow = {
  id: string;
  displayName: string;
  name: string;
  status: string;
  countryCode: string;
  createdAt: string;
  owner: {
    id: string;
    email: string;
    username: string;
    personVerificationStatus: string;
  } | null;
  serviceCategory: string | null;
  partnerListing: {
    id: string;
    slug: string;
    status: string;
    displayName: string;
    city: string;
    regionId: string;
    /** Linked Google place (AUT-114): the business page shows its Google rating. */
    googlePlaceId?: string | null;
  } | null;
};
