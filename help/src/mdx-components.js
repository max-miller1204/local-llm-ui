import { useMDXComponents as getDocsMDXComponents } from 'nextra-theme-docs'
import { LoomEmbed } from './components/LoomEmbed'

const docsComponents = getDocsMDXComponents()

export const useMDXComponents = components => ({
  ...docsComponents,
  LoomEmbed,
  ...components
})
