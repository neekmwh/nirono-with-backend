export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: "active" | "suspended" | "disabled";
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export type AuthContext = {
  sessionId: string;
  user: AuthUser;
  roles: string[];
  permissions: string[];
};

export type AppEnv = {
  Variables: {
    requestId: string;
    auth: AuthContext | null;
  };
};
