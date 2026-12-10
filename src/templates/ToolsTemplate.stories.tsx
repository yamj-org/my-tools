import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NextIntlClientProvider } from 'next-intl';
import messages from '@/locales/en.json';
import { ToolsTemplate } from './ToolsTemplate';

const meta = {
  title: 'Templates/ToolsTemplate',
  component: ToolsTemplate,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      // WORKAROUND: incompatibility issue between Storybook 10.5.8 and Next.js 16.4
      appDirectory: false,
    },
  },
  decorators: [
    (Story) => (
      <NextIntlClientProvider locale="en" messages={messages}>
        <Story />
      </NextIntlClientProvider>
    ),
  ],
} satisfies Meta<typeof ToolsTemplate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithNavigation: Story = {
  args: {
    nav: (
      <ul>
        <li>Tool 1</li>
        <li>Tool 2</li>
      </ul>
    ),
    children: <div>Tool content</div>,
  },
};
