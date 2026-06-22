/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from "@supabase/supabase-js";

const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Lazy initialization of the Supabase client
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

/**
 * SQL Schema for Supabase:
 * 
 * create table if not exists trello_workspace (
 *   id text primary key, -- e.g. "default-workspace"
 *   boards_json jsonb not null default '[]'::jsonb,
 *   members_json jsonb not null default '[]'::jsonb,
 *   updated_at timestamp with time zone default timezone('utc'::text, now()) not null
 * );
 * 
 * -- Enable Row Level Security (optional, or disable/add public access policy)
 * alter table trello_workspace enable row level security;
 * create policy "Allow public read/write access" on trello_workspace 
 *   for all using (true) with check (true);
 */

export const SUPABASE_SQL_SCHEMA = `create table if not exists trello_workspace (
  id text primary key,
  boards_json jsonb not null default '[]'::jsonb,
  members_json jsonb not null default '[]'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable open read/write access policies (or customize for Auth)
alter table trello_workspace enable row level security;
create policy "Allow open read access" on trello_workspace for select using (true);
create policy "Allow open write access" on trello_workspace for insert with check (true);
create policy "Allow open update access" on trello_workspace for update using (true);
`;

const WORKSPACE_ROW_ID = "default-workspace";

export interface WorkspaceSyncPayload {
  boards_json: any;
  members_json: any;
}

/**
 * Fetch workspace data from Supabase
 */
export async function fetchWorkspaceFromSupabase(): Promise<WorkspaceSyncPayload | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("trello_workspace")
      .select("boards_json, members_json")
      .eq("id", WORKSPACE_ROW_ID)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Row does not exist yet (not found), this is expected on first sync
        return null;
      }
      throw error;
    }

    return data as WorkspaceSyncPayload;
  } catch (err) {
    console.error("Error fetching workspace from Supabase:", err);
    throw err;
  }
}

/**
 * Save workspace data to Supabase (upsert)
 */
export async function saveWorkspaceToSupabase(payload: WorkspaceSyncPayload): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from("trello_workspace")
      .upsert({
        id: WORKSPACE_ROW_ID,
        boards_json: payload.boards_json,
        members_json: payload.members_json,
        updated_at: new Date().toISOString()
      }, {
        onConflict: "id"
      });

    if (error) {
      throw error;
    }
    return true;
  } catch (err) {
    console.error("Error saving workspace to Supabase:", err);
    throw err;
  }
}
