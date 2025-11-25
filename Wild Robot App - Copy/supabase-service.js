
const SUPABASE_URL = "https://tbdpsoawhlbmqmetjtlr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiZHBzb2F3aGxibXFtZXRqdGxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1MzIyOTEsImV4cCI6MjA3NjEwODI5MX0.xYyrfIuzR3p8qBOHL0bPGQ21ay57i_bA5CGlpDyJR04";

window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log("Supabase client initialized");

// Service functions will go here
window.SupabaseService = {
    getClient: () => window.supabaseClient,

    // Fetch players for a specific branch
    getPlayers: async (branchName) => {
        const { data, error } = await window.supabaseClient
            .from('players')
            .select('*')
            .eq('Branch', branchName);

        if (error) {
            console.error('Error fetching players:', error);
            return [];
        }

        console.log(`${branchName} players:`, data);
        return data;
    },

    // Archive a player - Disabled as 'archived' column does not exist
    archivePlayer: async (playerId) => {
        console.warn("Archiving is not currently supported by the database schema.");
        return;
    },

    // Permanently delete a player and their evaluations
    deletePlayer: async (playerId) => {
        const { error: evalError } = await window.supabaseClient
            .from('evaluations')
            .delete()
            .eq('player_id', playerId);

        if (evalError) {
            console.error('Error deleting evaluations:', evalError);
        }

        const { error } = await window.supabaseClient
            .from('players')
            .delete()
            .eq('id', playerId);

        if (error) {
            console.error('Error deleting player:', error);
            throw error;
        }
    },

    // Get latest evaluation for a player
    getLatestEvaluation: async (playerId) => {
        const { data, error } = await window.supabaseClient
            .from('evaluations')
            .select('*')
            .eq('player_id', playerId)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error('Error fetching evaluation:', error);
        }
        return data;
    },

    // Save (Upsert) evaluation
    saveEvaluation: async (evaluationData) => {
        const { data, error } = await window.supabaseClient
            .from('evaluations')
            .upsert(evaluationData)
            .select()
            .single();

        if (error) {
            console.error('Error saving evaluation:', error);
            throw error;
        }
        return data;
    },

    // Fetch skills for a player from the view
    getPlayerSkills: async (playerId) => {
        const { data, error } = await window.supabaseClient
            .from('player_skills')
            .select('*')
            .eq('player_id', playerId)
            .order('apparatus', { ascending: true })
            .order('level_rank', { ascending: true });

        if (error) {
            console.error('Error fetching player skills:', error);
            return [];
        }
        return data;
    },

    // Update player level (for progression: Bronze → Gold → Platinum → Diamond)
    updatePlayerLevel: async (playerId, newLevel) => {
        const { error } = await window.supabaseClient
            .from('players')
            .update({ level: newLevel })
            .eq('id', playerId);

        if (error) {
            console.error('Error updating player level:', error);
            throw error;
        }
        console.log(`Updated player ${playerId} to level: ${newLevel}`);
    }
};
