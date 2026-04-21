/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { FamilyData, Person, Relationship } from '../types/family';

const INITIAL_DATA: FamilyData = {
  persons: [
    { id: '1', firstName: 'James', lastName: 'Miller', gender: 'male', birthDate: '1945-05-12', isLiving: true, bio: 'Patriarch of the family.' },
    { id: '2', firstName: 'Martha', lastName: 'Miller', gender: 'female', birthDate: '1948-08-20', isLiving: true, bio: 'Matriarch of the family.' },
    { id: '3', firstName: 'Robert', lastName: 'Miller', gender: 'male', birthDate: '1972-03-15', isLiving: true, bio: 'Oldest son.' },
    { id: '4', firstName: 'Sarah', lastName: 'Chen', gender: 'female', birthDate: '1975-11-22', isLiving: true, bio: 'Wife of Robert.' },
    { id: '5', firstName: 'Lily', lastName: 'Miller', gender: 'female', birthDate: '2001-06-10', isLiving: true, bio: 'Granddaughter.' },
    { id: '6', firstName: 'David', lastName: 'Miller', gender: 'male', birthDate: '2005-09-28', isLiving: true, bio: 'Grandson.' },
  ],
  relationships: [
    { id: 'r1', person1Id: '1', person2Id: '2', type: 'spouse' },
    { id: 'r2', person1Id: '1', person2Id: '3', type: 'parent' },
    { id: 'r3', person1Id: '2', person2Id: '3', type: 'parent' },
    { id: 'r4', person1Id: '3', person2Id: '4', type: 'spouse' },
    { id: 'r5', person1Id: '3', person2Id: '5', type: 'parent' },
    { id: 'r6', person1Id: '4', person2Id: '5', type: 'parent' },
    { id: 'r7', person1Id: '3', person2Id: '6', type: 'parent' },
    { id: 'r8', person1Id: '4', person2Id: '6', type: 'parent' },
  ]
};

export const useFamilyStore = () => {
  const [data, setData] = useState<FamilyData>(() => {
    const saved = localStorage.getItem('family_tree_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  useEffect(() => {
    localStorage.setItem('family_tree_data', JSON.stringify(data));
  }, [data]);

  const addPerson = (person: Omit<Person, 'id'>) => {
    const newPerson = { ...person, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({
      ...prev,
      persons: [...prev.persons, newPerson]
    }));
    return newPerson;
  };

  const updatePerson = (id: string, updates: Partial<Person>) => {
    setData(prev => ({
      ...prev,
      persons: prev.persons.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const deletePerson = (id: string) => {
    setData(prev => ({
      persons: prev.persons.filter(p => p.id !== id),
      relationships: prev.relationships.filter(r => r.person1Id !== id && r.person2Id !== id)
    }));
  };

  const addRelationship = (rel: Omit<Relationship, 'id'>) => {
    const newRel = { ...rel, id: Math.random().toString(36).substr(2, 9) };
    setData(prev => ({
      ...prev,
      relationships: [...prev.relationships, newRel]
    }));
  };

  const deleteRelationship = (id: string) => {
    setData(prev => ({
      ...prev,
      relationships: prev.relationships.filter(r => r.id !== id)
    }));
  };

  return {
    data,
    addPerson,
    updatePerson,
    deletePerson,
    addRelationship,
    deleteRelationship
  };
};
