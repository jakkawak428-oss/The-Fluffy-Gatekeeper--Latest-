export declare function getRandomTruth(): string;
export declare function getRandomDare(): string;
export declare function getRandomWyr(): string;
export declare function getRandomParanoia(): string;
export declare function getRandomTod(): {
    kind: "Truth" | "Dare";
    prompt: string;
};
export declare function getRandomPrompt(): {
    category: string;
    prompt: string;
};
export declare function addPrompt(category: "truth" | "dare" | "wyr" | "paranoia", prompt: string): void;
//# sourceMappingURL=promptStore.d.ts.map