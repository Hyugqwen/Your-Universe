'use client';

import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import SkyCanvas from '../components/canvas/SkyCanvas';
import HorizonInput from '../components/canvas/HorizonInput';
import { useCosmicLogic } from '../hooks/useCosmicLogic';
import { Star as StarType } from '../types/universe';
import { supabase } from '../lib/supabase';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { UserPill } from '../components/layout/UserPill';
import { AuthModal } from '../components/auth/AuthModal';
import { ProfileModal } from '../components/auth/ProfileModal';
import './leaflet-setup.css';

// Dynamic import for Leaflet map (SSR: false)
const WorldMap = dynamic(() => import('../components/canvas/WorldMap'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#020617] animate-pulse" />
});

function HomeContent() {
  const [stars, setStars] = useState<StarType[]>([]);
  const [viewMode, setViewMode] = useState<'map' | 'sky'>('map');
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [replyingTo, setReplyingTo] = useState<StarType | null>(null);
  const [focusedStar, setFocusedStar] = useState<StarType | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const { user, profile } = useAuth();
  const { getLaunchTarget, getOrbitalPosition } = useCosmicLogic();

  useEffect(() => {
    // Fetch User Location on Mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setUserLocation([lat, lng]);
          setSelectedLocation([lat, lng]); 
        },
        (error) => {
          console.warn('Geolocation access denied or failed. Defaulting to world view.', error);
        }
      );
    }
  }, []);

  const fetchStars = useCallback(async () => {
    const { data, error } = await supabase
      .from('stars')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching stars:', error);
      setStars([]);
    } else {
      setStars(data || []);
    }
  }, []);

  useEffect(() => {
    fetchStars();
    
    console.log('🌌 Initializing Realtime Universe Connection...');
    const channel = supabase
      .channel('stars-realtime-global')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'stars' }, 
        (payload) => {
          console.log('✨ New Star Received via Realtime:', payload.new);
          // Only add if not already in state
          setStars((prev) => {
            if (prev.some(s => s.id === (payload.new as StarType).id)) return prev;
            return [...prev, payload.new as StarType];
          });
        }
      )
      .subscribe((status) => {
        console.log('📡 Realtime Status:', status);
        if (status === 'CHANNEL_ERROR') {
          console.error('❌ Realtime Connection Failed. Ensure Replication is enabled in Supabase!');
        }
      });

    return () => { supabase.removeChannel(channel); };
  }, [fetchStars]);

  const handleLaunch = async (content: string) => {
    const FIELD_SIZE = 3000;
    let targetX, targetY;

    if (replyingTo) {
      const parentReplies = stars.filter(s => s.parent_id === replyingTo.id).length;
      const pos = getOrbitalPosition(replyingTo, parentReplies, parentReplies + 1);
      targetX = pos.x;
      targetY = pos.y;
    } else {
      const target = getLaunchTarget(FIELD_SIZE, FIELD_SIZE * 0.7);
      targetX = target.x;
      targetY = target.y;
    }

    const newStarPayload = {
      content,
      author_name: profile?.username || 'Explorer ' + Math.floor(Math.random() * 1000),
      user_id: user?.id || null,
      parent_id: replyingTo?.id || null,
      lat: selectedLocation ? selectedLocation[0] : null,
      lng: selectedLocation ? selectedLocation[1] : null,
      x: targetX,
      y: targetY,
      is_launched: false,
      color: replyingTo ? '#93c5fd' : (Math.random() > 0.5 ? '#3b82f6' : '#60a5fa'),
    };

    try {
      console.log('🚀 Attempting to Launch Whisper to Supabase:', newStarPayload);
      const { data, error } = await supabase.from('stars').insert([newStarPayload]).select();
      
      if (error) {
        console.error('❌ Supabase Insert Error:', error.message, error.details, error.hint);
        throw error;
      }
      
      console.log('✨ Whisper Successfully Recorded:', data);
    } catch (err) {
      console.warn('⚠️ Supabase Launch Failed, local preview only.');
      // Fallback for UI preview if DB fails
      setStars((prev) => [...prev, { ...newStarPayload, id: `temp-${Date.now()}`, created_at: new Date().toISOString() } as StarType]);
    }

    setReplyingTo(null);
    setSelectedLocation(null);
  };

  return (
    <main className="w-full h-screen bg-[#020617] overflow-hidden select-none">
      {viewMode === 'map' ? (
        <WorldMap 
          stars={stars} 
          selectedLocation={selectedLocation}
          center={userLocation}
          onSetLocation={(lat, lng) => {
            setSelectedLocation([lat, lng]);
            setHasInteracted(true); // User clicked on map
          }}
          onSelectStar={(star) => {
            setFocusedStar(star);
            setHasInteracted(true); // User selected a star
            setViewMode('sky');
          }}
        />
      ) : (
        <SkyCanvas 
          stars={stars} 
          focusedStar={focusedStar}
          onReply={(star) => {
            setReplyingTo(star);
            setHasInteracted(true);
          }}
          onBack={() => {
            setViewMode('map');
            setFocusedStar(null);
          }}
        />
      )}
      
      {hasInteracted && (
        <HorizonInput 
          replyingTo={replyingTo} 
          lat={selectedLocation?.[0] || null}
          lng={selectedLocation?.[1] || null}
          onCancelReply={() => setReplyingTo(null)}
          onLaunch={handleLaunch}
        />
      )}

      <UserPill 
        onOpenAuth={() => setIsAuthOpen(true)} 
        onOpenProfile={() => setIsProfileOpen(true)} 
      />

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
      />

      <ProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
      />

      <div className="fixed top-4 left-4 md:top-10 md:left-10 pointer-events-none z-[2000]">
        <h1 className="text-lg md:text-2xl font-light tracking-[0.2em] text-white/80 uppercase">
          Your Universe
        </h1>
        <p className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.2em] md:tracking-widest mt-1 md:mt-2">
          {viewMode === 'map' ? 'Scan Planet Earth' : 'Scanning Constellation'}
        </p>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <HomeContent />
    </AuthProvider>
  );
}
