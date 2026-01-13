export interface AvatarObject {
    url?: string;
    localPath?: string;
    _id?: string;
}

export interface Address {
    _id?: string;
    name?: string;
    label?: string;
    line1?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
    phone?: string;
    isDefault?: boolean;
}

export type AuthProvider = 'local' | 'google' | 'twitter' | 'facebook';
export type SocialProvider = 'google' | 'twitter' | 'facebook';

export interface User {
        avatar?: string | AvatarObject;
        profileImage?: string | AvatarObject;
        username?: string;
        email?: string;
        fullName?: string;
        firstName?: string;
        lastName?: string;
        role?: string;
        password?: string;
        createdAt?: string;
        updatedAt?: string;
        phone?: string;
        bio?: string;
        location?: string;
        address?: Address[];
        social?: {
            facebook?: string;
            x?: string;
            linkedin?: string;
            instagram?: string;
        };
    id?: string;
    _id?: string;
    isEmailVerified?: boolean;
    loginType?: string;
    // Social auth fields
    authProvider?: AuthProvider;
    googleId?: string | null;
    twitterId?: string | null;
    facebookId?: string | null;
}

// Social Auth related interfaces
export interface LinkedAccount {
    provider: SocialProvider;
    linkedAt: string;
}

export interface LinkedAccountsResponse {
    linkedAccounts: LinkedAccount[];
    authProvider: AuthProvider;
    canUnlink: boolean;
    canUnlinkGoogle: boolean;
    canUnlinkTwitter: boolean;
    canUnlinkFacebook: boolean;
}

export interface SocialVerifyPayload {
    provider: SocialProvider;
    accessToken: string;
}

export interface SocialLinkPayload {
    provider: SocialProvider;
    accessToken: string;
}

export interface SocialAuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
}