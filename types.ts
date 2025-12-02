import React from 'react';

export interface PresaleRound {
  name: string;
  allocation: string;
  price: string;
  raise: string;
  color: string;
}

export interface RoadmapItem {
  month: string;
  title: string;
  items: string[];
}

export interface EcoPlatform {
  name: string;
  icon: React.ReactNode;
}

export interface TokenAlloc {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}