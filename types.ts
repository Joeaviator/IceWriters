
export type ModuleType = 'IDEA_LAB' | 'OUTLINE_FORGE' | 'REWRITE_CORE' | 'DRILL_ZONE' | 'VISUAL_FORGE' | 'ARCHIVES' | 'HOME';

export interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
}
