// Serves /api/generate/flashcards, /mindmap and /from-memory (see vercel.json rewrite) from one function.
import { makeDispatcher } from '../lib/dispatch.js';
import flashcards from '../lib/generate/flashcards.js';
import mindmap from '../lib/generate/mindmap.js';
import fromMemory from '../lib/generate/from-memory.js';

export default makeDispatcher({ flashcards, mindmap, 'from-memory': fromMemory });
