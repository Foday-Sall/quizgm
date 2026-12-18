export function readStored(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeStored(key: string, value: string): void {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage full or blocked: the value only lives for this visit.
    }
}

export function readJson<T>(key: string): T | null {
    const raw = readStored(key);
    if (raw === null) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function removeStored(key: string): void {
    try {
        localStorage.removeItem(key);
    } catch {
        // Storage blocked: nothing to remove.
    }
}

export function storedKeys(prefix: string): string[] {
    const keys: string[] = [];
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith(prefix)) keys.push(key);
        }
    } catch {
        // Storage blocked: no keys.
    }
    return keys;
}
