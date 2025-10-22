export const API_CONFIG = {
    BASE_URL: 'http://localhost:3000',
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/api/auth/login',
            REGISTER: '/api/auth/register',
            PROFILE: '/api/auth/profile',
            REFRESH: '/api/auth/refresh',
            LOGOUT: '/api/auth/logout'
        },
        BREEDS: '/api/breeds',
        BREED_BY_ID: '/api/breeds',
        BREED_SEARCH: '/api/breeds/search',
        BREED_SYNC: '/api/breeds/sync',
        IMAGES: {
            BY_BREED: '/api/images/breed',
            RANDOM: '/api/images/random',
            BY_ID: '/api/images'
        },
        HEALTH: '/health'
    },
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
} as const;

export const AUTH_CONFIG = {
    TOKEN_KEY: 'auth_token',
    REFRESH_TOKEN_KEY: 'refresh_token',
    USER_KEY: 'user_data',
    TOKEN_EXPIRY_BUFFER: 5 * 60 * 1000
} as const;

export const TOAST_CONFIG = {
    DEFAULT_DURATION: 5000,
    SUCCESS_DURATION: 3000,
    ERROR_DURATION: 7000
} as const;

export const PAGINATION_CONFIG = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
} as const;