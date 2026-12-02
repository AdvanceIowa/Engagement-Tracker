"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { getMeFresh } from "@/lib/api/user";
import { User } from "@/interfaces/user";

const UserContext = createContext<User>(null);
const UserActionsContext = createContext<{
  refreshUser: () => Promise<User>;
} | null>(null);

export function UserProvider({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const [currentUser, setCurrentUser] = useState(user);
  const [syncedUser, setSyncedUser] = useState(user);

  if (user !== syncedUser) {
    setSyncedUser(user);
    setCurrentUser(user);
  }

  const refreshUser = useCallback(async () => {
    const freshUser = await getMeFresh();
    setCurrentUser(freshUser);
    return freshUser;
  }, []);

  return (
    <UserContext.Provider value={currentUser}>
      <UserActionsContext.Provider value={{ refreshUser }}>
        {children}
      </UserActionsContext.Provider>
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}

export function useUserActions() {
  const actions = useContext(UserActionsContext);

  if (!actions) {
    throw new Error("useUserActions must be used within a UserProvider");
  }

  return actions;
}
