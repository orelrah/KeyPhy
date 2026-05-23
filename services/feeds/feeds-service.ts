import { mockAgents } from "@/data/mock/agents";
import { mockKnowledgeNotes } from "@/data/mock/knowledge";
import { mockOpportunities } from "@/data/mock/opportunities";
import { mockResearchItems, mockSignals } from "@/data/mock/research";

export function getSignals() {
  return mockSignals;
}

export function getAgentCards() {
  return mockAgents;
}

export function getResearchItems() {
  return mockResearchItems;
}

export function getOpportunities() {
  return mockOpportunities;
}

export function getKnowledgeNotes() {
  return mockKnowledgeNotes;
}
