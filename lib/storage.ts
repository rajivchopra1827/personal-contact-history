import { Contact, PersonalEvent, Import } from '@/types';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), '.data');
const CONTACTS_FILE = join(DATA_DIR, 'contacts.json');
const EVENTS_FILE = join(DATA_DIR, 'events.json');
const IMPORTS_FILE = join(DATA_DIR, 'imports.json');

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, defaultValue: T[]): T[] {
  ensureDataDir();
  if (!existsSync(filePath)) {
    writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as T[];
  } catch {
    return defaultValue;
  }
}

function writeJsonFile<T>(filePath: string, data: T[]): void {
  ensureDataDir();
  writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Contacts
export function getContacts(): Contact[] {
  return readJsonFile<Contact>(CONTACTS_FILE, []);
}

export function saveContacts(contacts: Contact[]): void {
  writeJsonFile(CONTACTS_FILE, contacts);
}

export function addContact(contact: Contact): void {
  const contacts = getContacts();
  contacts.push(contact);
  saveContacts(contacts);
}

export function updateContact(id: string, updates: Partial<Contact>): void {
  const contacts = getContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index >= 0) {
    contacts[index] = { ...contacts[index], ...updates };
    saveContacts(contacts);
  }
}

export function insertContacts(newContacts: Contact[]): void {
  const contacts = getContacts();
  contacts.push(...newContacts);
  saveContacts(contacts);
}

// Events
export function getEvents(): PersonalEvent[] {
  return readJsonFile<PersonalEvent>(EVENTS_FILE, []);
}

export function saveEvents(events: PersonalEvent[]): void {
  writeJsonFile(EVENTS_FILE, events);
}

// Imports
export function getImports(): Import[] {
  return readJsonFile<Import>(IMPORTS_FILE, []);
}

export function addImport(importRecord: Import): void {
  const imports = getImports();
  imports.push(importRecord);
  writeJsonFile(IMPORTS_FILE, imports);
}

