// Public settings for the app. Nothing secret goes in this file.
// Everything here is meant to be seen by every visitor's browser, so it is safe to keep here:
//  - supabaseUrl: the address of the online database.
//  - supabaseKey: the "publishable" key. It only lets the page knock on the doors we built;
//    the database rules decide what each door allows. (The private "service" key never goes in any file.)
//  - googleClientId: the Google sign-in ID. Leave empty to run without sign-in.
window.HB_CONFIG = {
  supabaseUrl: 'https://ewvcsgdtjhvjgoiztwbg.supabase.co',
  supabaseKey: 'sb_publishable_mJ5sZbZYnaXJu6Ey2Jy75Q_LXzCdXoM',
  googleClientId: ''
};
