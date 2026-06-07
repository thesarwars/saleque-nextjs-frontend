"use client";

// Module-level permission store — mirrors the useCachedProfile pattern.
// Loaded once per session (or on workspace switch) from GET /me/permissions.

let _permissions: Set<string> = new Set();
let _loaded = false;
const _listeners = new Set<() => void>();

export function setPermissions(perms: string[]): void {
  _permissions = new Set(perms);
  _loaded = true;
  _listeners.forEach((l) => l());
}

export function hasPermission(perm: string): boolean {
  return _permissions.has("*") || _permissions.has(perm);
}

export function isLoaded(): boolean {
  return _loaded;
}

export function clearPermissions(): void {
  _permissions = new Set();
  _loaded = false;
  _listeners.forEach((l) => l());
}

export function subscribePermissions(listener: () => void): () => void {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
}

export function getSnapshot(): boolean {
  return _loaded;
}
