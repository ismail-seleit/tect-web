export type Role = 'user' | 'assistant' | 'system';

export type MessageType = 'text' | 'image' | 'options' | 'prompt-output';

export interface ArchitecturalDirection {
  id: string;
  title: string;
  description: string;
}

export interface Message {
  id: string;
  role: Role;
  type: MessageType;
  content: string; // Text content or JSON string for options
  imageData?: string; // Base64 string for images
  imageCategory?: 'geometry' | 'style' | 'render'; // Categorize images for UI styling
  options?: ArchitecturalDirection[]; // For 'options' type
  isTyping?: boolean;
}

export interface AnalysisResult {
  tier: 'TIER 0' | 'TIER 1' | 'TIER 2' | 'TIER 3' | 'TIER 4' | 'TEXT_CONCEPT';
  summary: string;
}

export interface DirectionsResult {
  directions: ArchitecturalDirection[];
}

export enum AppState {
  Idle,
  AnalyzingGeometry,
  AwaitingContextInput,
  GeneratingDirections,
  AwaitingDirectionSelection,
  GeneratingPrompt,
  AwaitingNextStepSelection,
  // Refinement Workflow States
  AwaitingRenderUpload,
  AwaitingEditRequest,
  GeneratingEditDirections,
  AwaitingEditDirectionSelection,
  GeneratingEditPrompt,
  Done
}