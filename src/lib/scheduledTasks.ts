// Mock edge function to simulate scheduled task for updating movie availability
// This runs client-side as a simulation

import { supabase } from "@/integrations/supabase/client";

export const simulateScheduledAvailabilityUpdate = async () => {
  console.log("[Scheduled Task] Checking movie availability...");
  
  // Simulate checking movie release dates and updating availability
  // In a real app, this would be a Supabase Edge Function running on a schedule
  
  try {
    const { data: movies, error } = await supabase
      .from("movies")
      .select("id, title, release_date, is_available")
      .eq("is_available", true);
    
    if (error) {
      console.error("[Scheduled Task] Error fetching movies:", error);
      return;
    }
    
    console.log(`[Scheduled Task] Found ${movies?.length || 0} available movies`);
    
    // For demo purposes, we just log the movies
    // In a real implementation, you might mark older movies as unavailable
    movies?.forEach((movie) => {
      console.log(`[Scheduled Task] Movie: ${movie.title} - Available: ${movie.is_available}`);
    });
    
    console.log("[Scheduled Task] Availability check complete");
  } catch (err) {
    console.error("[Scheduled Task] Unexpected error:", err);
  }
};

// Function to simulate a delayed availability status update (for demo)
export const mockUpdateMovieAvailability = async (
  movieId: string, 
  isAvailable: boolean
): Promise<boolean> => {
  console.log(`[Mock Task] Updating movie ${movieId} availability to ${isAvailable}...`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  try {
    const { error } = await supabase
      .from("movies")
      .update({ is_available: isAvailable })
      .eq("id", movieId);
    
    if (error) {
      console.error("[Mock Task] Error updating movie:", error);
      return false;
    }
    
    console.log("[Mock Task] Movie availability updated successfully");
    return true;
  } catch (err) {
    console.error("[Mock Task] Unexpected error:", err);
    return false;
  }
};
