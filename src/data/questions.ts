// Trivia data for the voting widget.
// Each question has 2 options, a correct index, and a plain-English explanation.
// Topic: how Large Language Models actually work under the hood.

export type Question = {
  id: string;
  prompt: string;
  options: [string, string];
  correctIndex: 0 | 1;
  explanation: string;
};

export const questions: Question[] = [
  {
    id: "q1-next-token",
    prompt: "When ChatGPT writes a sentence, how does it decide the next word?",
    options: [
      "It looks up the answer in a stored database of conversations",
      "It predicts the most statistically likely next token based on patterns learned during training",
    ],
    correctIndex: 1,
    explanation:
      "An LLM has no database of answers. For every position, it produces a probability distribution over its entire vocabulary (often 50,000+ tokens) and samples one. The 'knowledge' lives in billions of weights that shape those probabilities — it's pure pattern continuation, not retrieval.",
  },
  {
    id: "q2-backprop",
    prompt: "During training, when an LLM predicts the wrong next word, what specifically gets adjusted?",
    options: [
      "The wrong word is removed from the model's vocabulary",
      "Gradients flow backward through every layer, nudging billions of weights toward predictions that would have produced the right word",
    ],
    correctIndex: 1,
    explanation:
      "This is backpropagation. The error (loss) is measured, then calculus determines how each weight contributed to the mistake. Every weight gets a tiny push in the direction that would reduce the error. Repeat this trillions of times across trillions of tokens — that's training.",
  },
  {
    id: "q3-qkv",
    prompt: "In the attention mechanism, what role do Query, Key, and Value vectors play for each token?",
    options: [
      "Query asks 'who's relevant to me?', Key answers 'here's what I represent', Value carries the actual information that gets mixed forward",
      "They're three identical copies of the token stored for redundancy across layers",
    ],
    correctIndex: 0,
    explanation:
      "Each token produces all three. The Query of one token is dot-producted against the Keys of every other token to get attention scores. Those scores weight the Values, which get summed into the token's new representation. That's how 'it' in 'the trophy didn't fit in the suitcase because it was too big' attends to 'trophy', not 'suitcase'.",
  },
  {
    id: "q4-quadratic",
    prompt: "Why does doubling the prompt length roughly quadruple the compute cost in standard transformers?",
    options: [
      "Because the model reads each word twice for accuracy",
      "Because self-attention compares every token to every other token, so cost scales with sequence length squared",
    ],
    correctIndex: 1,
    explanation:
      "This is the famous quadratic attention problem. A prompt of N tokens requires roughly N×N comparisons. Doubling N quadruples the work. It's why long context windows are expensive and why architectures like FlashAttention, sliding-window attention, and Mamba/SSMs exist — they try to escape this scaling.",
  },
  {
    id: "q5-temperature",
    prompt: "Why does lowering temperature make outputs more deterministic but also more repetitive?",
    options: [
      "Lower temperature reduces processing speed, leaving less time for creativity",
      "Temperature divides logits before softmax — lower values sharpen the probability distribution so the top token dominates",
    ],
    correctIndex: 1,
    explanation:
      "The model produces a logit (raw score) for every token. Softmax converts these to probabilities. Dividing by a low temperature like 0.1 amplifies differences between high and low scores, so the top token wins almost every time. At temperature 0 you always pick the argmax — predictable but prone to loops.",
  },
  {
    id: "q6-context-memory",
    prompt: "How does an LLM 'remember' what you said earlier in a conversation?",
    options: [
      "The whole conversation history is re-sent in the prompt every turn — there's no persistent memory between calls",
      "Each message is saved to the model's long-term memory inside its weights",
    ],
    correctIndex: 0,
    explanation:
      "LLMs are stateless between API calls. The 'memory' is an illusion: your client re-sends the full transcript every turn. Once the conversation exceeds the context window, earlier turns get truncated and the model genuinely forgets. Weights aren't updated by chats — that would require training.",
  },
  {
    id: "q7-hallucination",
    prompt: "Why do LLMs hallucinate facts confidently?",
    options: [
      "Because their training data is outdated and needs refreshing",
      "Because they generate text by predicting plausible-sounding token sequences, not by checking against a fact store",
    ],
    correctIndex: 1,
    explanation:
      "LLMs have no built-in mechanism to distinguish 'this is true' from 'this is plausible-sounding'. If a citation pattern is statistically likely, the model produces it — even if no such paper exists. Confidence is a property of the language, not of grounded knowledge. RAG and tool use exist precisely to patch this.",
  },
  {
    id: "q8-sampling",
    prompt: "Why can the exact same prompt produce different answers across runs?",
    options: [
      "Because the model learns from each conversation and changes between calls",
      "Because at each step the next token is sampled randomly from the probability distribution rather than always picking the maximum",
    ],
    correctIndex: 1,
    explanation:
      "With temperature > 0, the model rolls weighted dice over the probability distribution. Two identical prompts will branch differently after the first stochastic choice, and divergence compounds with every token. Set temperature to 0 (or seed the sampler) and you get reproducible output.",
  },
  {
    id: "q9-tokenization",
    prompt: "Why do LLMs sometimes miscount the letters in a word like 'strawberry'?",
    options: [
      "Because they don't see individual letters — they see tokens that often span multiple characters",
      "Because counting wasn't included in their training data",
    ],
    correctIndex: 0,
    explanation:
      "Tokenizers like BPE chunk text into subword units. 'Strawberry' might become ['straw', 'berry'] or ['st', 'raw', 'berry']. The model never sees the raw letters, only token IDs. Asking it to count r's is asking it to introspect a representation it doesn't have direct access to.",
  },
  {
    id: "q10-arithmetic",
    prompt: "Why are vanilla LLMs unreliable at arithmetic like 47 × 83?",
    options: [
      "Because they don't have a calculator module built in",
      "Because they predict digit-tokens as language patterns rather than executing an algorithm — they approximate rather than compute",
    ],
    correctIndex: 1,
    explanation:
      "There's no arithmetic unit inside a transformer. To produce '3901' the model has to predict each digit token in sequence based on patterns of similar multiplications it saw in training. It can interpolate near-by examples but has no mechanism for exact long multiplication, which is why tool-use (calling a real calculator) dramatically improves accuracy.",
  },
  {
    id: "q11-no-planning",
    prompt: "Why does an LLM sometimes contradict itself within the same paragraph?",
    options: [
      "Because each token is generated one at a time without an explicit global plan, and once a token is emitted it can't be revised",
      "Because the model has multiple competing personalities trained into it",
    ],
    correctIndex: 0,
    explanation:
      "Standard autoregressive generation is left-to-right with no backtracking. The model commits to each token before seeing what comes next. Early commitments can paint it into a corner — it then tries to make subsequent text consistent with what it already said, sometimes producing contradictions or doubling down on a wrong claim.",
  },
  {
    id: "q12-embeddings",
    prompt: "What is an embedding vector for a word?",
    options: [
      "A list of hundreds or thousands of numbers placing the word in a high-dimensional space where related words sit nearby",
      "An encrypted version of the word stored for security during training",
    ],
    correctIndex: 0,
    explanation:
      "Each token maps to a learned vector — often 4096+ dimensions in modern models. 'King' and 'queen' end up close together; 'king' minus 'man' plus 'woman' lands near 'queen'. Geometry encodes meaning, and every layer of the transformer is essentially transforming these vectors based on context.",
  },
  {
    id: "q13-residual",
    prompt: "Why do transformers use residual connections (adding the input back to each layer's output)?",
    options: [
      "To save memory by reusing the same tensor across layers",
      "To let gradients flow through deep networks without vanishing, and to let layers refine the signal rather than replace it",
    ],
    correctIndex: 1,
    explanation:
      "Without residuals, gradients shrink exponentially as they backprop through dozens of layers, making training unstable. The skip connection (output = layer(x) + x) gives gradients a highway. It also reframes each layer as a small refinement to a running representation rather than a from-scratch transformation.",
  },
  {
    id: "q14-pretraining-vs-finetune",
    prompt: "What's the core difference between pretraining and fine-tuning?",
    options: [
      "Pretraining uses GPUs while fine-tuning uses CPUs",
      "Pretraining learns general language patterns from massive raw text; fine-tuning nudges those weights on a smaller curated dataset to specialize behavior",
    ],
    correctIndex: 1,
    explanation:
      "Pretraining is months of compute on trillions of tokens, learning a foundation. Fine-tuning starts from those weights and continues training on a much smaller dataset (instructions, dialogue, code reviews, etc.) for a short time. The model doesn't 'forget' what it learned — it specializes. Same algorithm (gradient descent), wildly different scale and goal.",
  },
  {
    id: "q15-rlhf",
    prompt: "What does RLHF (Reinforcement Learning from Human Feedback) actually train?",
    options: [
      "It trains the LLM directly using human-written ideal answers",
      "Humans rank model outputs to train a reward model, which then guides the LLM to favor high-reward outputs via reinforcement learning",
    ],
    correctIndex: 1,
    explanation:
      "Step 1: humans rank pairs of responses. Step 2: a separate reward model learns to predict those rankings. Step 3: the LLM is fine-tuned (often with PPO or DPO) to maximize reward-model scores. Humans don't directly write the data — they shape preferences, and the reward model becomes a scalable proxy for human taste.",
  },
  {
    id: "q16-positional",
    prompt: "Without positional encoding, what would an LLM see when processing a sentence?",
    options: [
      "An ordered sequence with timestamps attached to each word",
      "An unordered set of tokens — 'dog bites man' and 'man bites dog' would look identical to the model",
    ],
    correctIndex: 1,
    explanation:
      "Self-attention is permutation-invariant by default — it has no built-in notion of order. Positional encodings (sinusoidal, learned, or rotary like RoPE) inject order information into token vectors so the model can distinguish word positions. Without them, syntax collapses entirely.",
  },
  {
    id: "q17-kv-cache",
    prompt: "Why does inference use a KV cache during text generation?",
    options: [
      "To store conversation history across separate API calls",
      "So that previously computed Key and Value vectors don't have to be recomputed on every new token, dramatically speeding up generation",
    ],
    correctIndex: 1,
    explanation:
      "Generating token N requires attending to all earlier tokens. Without caching, the model would redo all that work for every new token. The KV cache stores Keys and Values from prior steps so each new token only needs fresh computation for itself. It's why generation gets memory-heavy on long outputs — the cache grows.",
  },
  {
    id: "q18-loss",
    prompt: "What loss function is typically minimized during LLM pretraining?",
    options: [
      "Cross-entropy on the next-token prediction — penalizing the model when it assigns low probability to the actual next token",
      "Mean squared error between the model's output and the target sentence",
    ],
    correctIndex: 0,
    explanation:
      "For every position, the model outputs a probability distribution over the vocabulary. Cross-entropy loss is roughly negative log-probability of the correct token. Confident and right = tiny loss. Confident and wrong = huge loss. Averaged over trillions of tokens, this single objective produces all the emergent capability we see.",
  },
  {
    id: "q19-emergent-scale",
    prompt: "Why do certain capabilities like multi-step reasoning seem to 'emerge' suddenly with model scale?",
    options: [
      "Because researchers manually add new modules at certain parameter counts",
      "Because some abilities require a threshold of representational capacity — below it, performance is near-random; above it, the model can finally compose the right circuits",
    ],
    correctIndex: 1,
    explanation:
      "Emergent abilities are debated, but the pattern is real for some tasks: smaller models score near zero on benchmarks like multi-step arithmetic, then performance jumps sharply past a certain scale. One explanation is that the task requires combining several sub-skills, and the model needs enough capacity to learn all of them simultaneously before any output looks correct.",
  },
  {
    id: "q20-no-online-learning",
    prompt: "Why doesn't an LLM permanently learn from your conversations with it?",
    options: [
      "Because privacy laws forbid it",
      "Because weight updates require gradient descent on labeled data — chat-time inference is forward-pass only and never modifies the weights",
    ],
    correctIndex: 1,
    explanation:
      "Inference and training are different pipelines. When you chat, the model runs a forward pass and produces tokens — no gradients computed, no weights changed. To incorporate new behavior the model would need a fine-tuning run on curated data, which happens offline. This is why telling a model 'remember this for next time' has no effect across sessions.",
  },
];
