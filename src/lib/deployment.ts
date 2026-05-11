const fallbackPoolManager = "0x000000000004444c5dc75cB358380D2e3dE08A90";

function publicEnv(key: string) {
  const value = process.env[key];
  return value && value.trim() ? value.trim() : "TBD";
}

export const CONTRACT_ADDRESSES = {
  token: publicEnv("NEXT_PUBLIC_SC_TOKEN"),
  hook: publicEnv("NEXT_PUBLIC_SC_HOOK"),
  router: publicEnv("NEXT_PUBLIC_SC_ROUTER"),
  lens: publicEnv("NEXT_PUBLIC_SC_LENS"),
  poolManager: process.env.NEXT_PUBLIC_POOL_MANAGER?.trim() || fallbackPoolManager,
};

export const isDeploymentConfigured =
  CONTRACT_ADDRESSES.token !== "TBD" &&
  CONTRACT_ADDRESSES.hook !== "TBD" &&
  CONTRACT_ADDRESSES.router !== "TBD" &&
  CONTRACT_ADDRESSES.lens !== "TBD";
