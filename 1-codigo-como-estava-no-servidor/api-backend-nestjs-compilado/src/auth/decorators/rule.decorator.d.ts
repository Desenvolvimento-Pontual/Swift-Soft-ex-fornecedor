export declare const RULES_META = "required_rules";
export type RuleMatch = 'any' | 'all';
export declare function Rule(rules: string | string[], match?: RuleMatch): MethodDecorator;
export declare function Authz(rules: string | string[], match?: RuleMatch): MethodDecorator;
