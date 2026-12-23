import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import {
  Bot,
  Braces,
  Database,
  GitBranch,
  Globe,
  KeyRound,
  Layers,
  LogIn,
  MessageSquare,
  Receipt,
  Rocket,
  SquareTerminal,
  Users,
  Wallet,
} from 'lucide-react';
import type { MDXComponents } from 'mdx/types';

// Icons the pages use on <Card icon={...} />, so pages need no imports.
const icons = {
  Bot,
  Braces,
  Database,
  GitBranch,
  Globe,
  KeyRound,
  Layers,
  LogIn,
  MessageSquare,
  Receipt,
  Rocket,
  SquareTerminal,
  Users,
  Wallet,
};

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Step,
    Steps,
    Tab,
    Tabs,
    ...icons,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
