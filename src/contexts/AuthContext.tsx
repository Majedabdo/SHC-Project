import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Profile, Facility, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  facility: Facility | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string, role: UserRole, facilityData?: Partial<Facility>) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    return data as Profile;
  };

  const fetchFacility = async (userId: string) => {
    const { data, error } = await supabase
      .from('facilities')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (!error && data) {
      return data as Facility;
    }
    return null;
  };

  const refreshProfile = async () => {
    if (user) {
      const profileData = await fetchProfile(user.id);
      setProfile(profileData);
      if (profileData?.role === 'facility') {
        const facilityData = await fetchFacility(user.id);
        setFacility(facilityData);
      }
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer profile fetch to avoid deadlock
          setTimeout(() => {
            fetchProfile(session.user.id).then(profileData => {
              setProfile(profileData);
              if (profileData?.role === 'facility') {
                fetchFacility(session.user.id).then(setFacility);
              } else {
                setFacility(null);
              }
            });
          }, 0);
        } else {
          setProfile(null);
          setFacility(null);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchProfile(session.user.id).then(profileData => {
          setProfile(profileData);
          if (profileData?.role === 'facility') {
            fetchFacility(session.user.id).then(setFacility);
          }
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (
    email: string, 
    password: string, 
    name: string, 
    role: UserRole,
    facilityData?: Partial<Facility>
  ) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          name,
          role
        }
      }
    });

    if (error) {
      return { error };
    }

    // If facility role, create facility record after profile is created
    if (role === 'facility' && data.user && facilityData) {
      // Wait a moment for the trigger to create the profile
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const { error: facilityError } = await supabase
        .from('facilities')
        .insert({
          user_id: data.user.id,
          facility_name: facilityData.facility_name || 'New Facility',
          facility_type: facilityData.facility_type || 'hospital',
          city: facilityData.city || 'Riyadh',
          region: facilityData.region,
          address: facilityData.address,
          hr_manager_name: facilityData.hr_manager_name,
          hr_manager_email: facilityData.hr_manager_email,
          hr_manager_phone: facilityData.hr_manager_phone
        });

      if (facilityError) {
        console.error('Error creating facility:', facilityError);
      }
    }

    return { error: null };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setFacility(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      facility,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}