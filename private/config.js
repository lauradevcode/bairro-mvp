// Only accept the Bairro project linked through Vercel Marketplace.
const ref = "wgkeclkhmvgfdoyvyole";
const url = "https://" + ref + ".supabase.co";
module.exports = function config() {
  const env = process.env;
  const matches =
    (!env.SUPABASE_PROJECT_REF || env.SUPABASE_PROJECT_REF === ref) &&
    [env.SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_URL].every(
      (x) => !x || x.replace(/\/$/, "") === url,
    );
  const key =
    env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return {
    url,
    apikey: matches && key?.startsWith("sb_publishable_") ? key : null,
  };
};
