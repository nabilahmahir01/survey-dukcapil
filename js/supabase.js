const SUPABASE_URL = "https://lmxrkisaafnqpuktilmy.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxteHJraXNhYWZucXB1a3RpbG15Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxOTQyNjYsImV4cCI6MjA5OTc3MDI2Nn0.O2lDAZebVemUmKY2jMcZp4ORF0V4mRjCObgJ6soGuTM";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
console.log("Supabase Connected!");
console.log(supabaseClient);