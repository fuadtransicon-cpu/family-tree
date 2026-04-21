/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  deathDate?: string;
  gender: 'male' | 'female' | 'other';
  bio?: string;
  photoUrl?: string;
  isLiving: boolean;
}

export type RelationshipType = 'parent' | 'spouse' | 'partner' | 'sibling' | 'child';

export interface Relationship {
  id: string;
  person1Id: string;
  person2Id: string;
  type: RelationshipType;
  metadata?: {
    marriageDate?: string;
    divorceDate?: string;
  };
}

export interface FamilyData {
  persons: Person[];
  relationships: Relationship[];
}
