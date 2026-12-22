import * as React from 'react';

import { Button } from '@/components/ui/button';
import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { Sidebar } from '../sidebar';

describe('Sidebar', () => {
  test('should render and open sidebar when triggered', async () => {
    const TestComponent = () => {
      const [open, setOpen] = React.useState(false);

      return (
        <div>
          <Button onClick={() => setOpen(true)}>Open Left Sidebar</Button>
          <Sidebar
            open={open}
            onOpenChange={setOpen}
            side="left"
            title="Sidebar Title"
            description="Sidebar Description"
          >
            <div>Sidebar Body Content</div>
          </Sidebar>
        </div>
      );
    };

    rtlRender(<TestComponent />);

    expect(screen.queryByText('Sidebar Body Content')).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Open Left Sidebar' }),
    );

    expect(await screen.findByText('Sidebar Body Content')).toBeInTheDocument();
    expect(screen.getByText('Sidebar Title')).toBeInTheDocument();
    expect(screen.getByText('Sidebar Description')).toBeInTheDocument();

    // Close button test
    const closeButton = screen.getByRole('button', { name: 'Close sidebar' });
    await userEvent.click(closeButton);

    await waitFor(() => {
      expect(
        screen.queryByText('Sidebar Body Content'),
      ).not.toBeInTheDocument();
    });
  });

  test('should support right side position', async () => {
    const TestRightSidebar = () => (
      <Sidebar open={true} side="right" title="Right Sidebar">
        <div>Right Body</div>
      </Sidebar>
    );

    rtlRender(<TestRightSidebar />);

    expect(screen.getByText('Right Sidebar')).toBeInTheDocument();
    expect(screen.getByText('Right Body')).toBeInTheDocument();
  });
});
