/** Profile photo: check a file before uploading, then upload, replace or remove it. */
import { api, saveSession, type SessionUser } from '@/lib/api';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** A sentence for the player when the file can't be used, or null when it can. */
export function photoProblem(file: File): string | null {
    if (!PHOTO_TYPES.includes(file.type)) return 'Choose a JPG, PNG or WebP photo.';
    if (file.size > MAX_PHOTO_BYTES) return 'That photo is larger than 2 MB. Choose a smaller one.';
    return null;
}

export async function uploadPhoto(file: File): Promise<SessionUser> {
    const form = new FormData();
    form.append('avatar', file);
    const { user } = await api<{ user: SessionUser }>('/profile/avatar', { method: 'POST', body: form });

    return storeUser(user);
}

export async function removePhoto(): Promise<SessionUser> {
    const { user } = await api<{ user: SessionUser }>('/profile/avatar', { method: 'DELETE' });

    return storeUser(user);
}

/** Keeps the signed-in copy of the user in step with the server (for example the new photo link). */
function storeUser(user: SessionUser): SessionUser {
    saveSession(user);

    return user;
}
