import * as React from 'react';

import { describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui/button';
import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { ConfirmationDialog } from '../confirmation-dialog';

describe('ConfirmationDialog', () => {
  it('handles trigger-based confirmation flow and uses i18n cancel label by default', async () => {
    const titleText = 'Are you sure?';
    const bodyText = 'Are you sure you want to delete this item?';
    const confirmationButtonText = 'Confirm';
    const openButtonText = 'Open';

    rtlRender(
      <ConfirmationDialog
        icon="danger"
        title={titleText}
        body={bodyText}
        confirmButton={<Button>{confirmationButtonText}</Button>}
        triggerButton={<Button>{openButtonText}</Button>}
      />,
    );

    expect(screen.queryByText(titleText)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: openButtonText }));

    expect(await screen.findByText(titleText)).toBeInTheDocument();
    expect(screen.getByText(bodyText)).toBeInTheDocument();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('fixed');
    expect(dialog).not.toHaveClass('relative');

    // Default cancel button uses Vietnamese locale ("Hủy bỏ") on the left of the confirm button
    const cancelBtn = screen.getByRole('button', { name: 'Hủy bỏ' });
    const confirmBtn = screen.getByRole('button', {
      name: confirmationButtonText,
    });
    expect(
      cancelBtn.compareDocumentPosition(confirmBtn) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await userEvent.click(cancelBtn);

    await waitFor(() =>
      expect(screen.queryByText(titleText)).not.toBeInTheDocument(),
    );
    expect(screen.queryByText(bodyText)).not.toBeInTheDocument();
  });

  it('supports controlled mode, children summary card, success tone, and preventClose guard', async () => {
    const handleOpenChange = vi.fn();

    const { rerender } = rtlRender(
      <ConfirmationDialog
        open
        onOpenChange={handleOpenChange}
        preventClose
        icon="success"
        title="Xác nhận hoàn tất?"
        body="Trạng thái sẽ chuyển sang SUCCESS."
        confirmButton={<Button>Xác nhận</Button>}
      >
        <div>Summary Card Preview</div>
      </ConfirmationDialog>,
    );

    expect(await screen.findByText('Xác nhận hoàn tất?')).toBeInTheDocument();
    expect(screen.getByText('Summary Card Preview')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: 'Hủy bỏ' });
    const closeBtn = screen.getByRole('button', { name: 'Đóng' });
    expect(cancelBtn).toBeDisabled();
    expect(closeBtn).toBeDisabled();

    await userEvent.click(cancelBtn);
    await userEvent.click(closeBtn);
    expect(handleOpenChange).not.toHaveBeenCalled();

    rerender(
      <ConfirmationDialog
        open
        onOpenChange={handleOpenChange}
        preventClose={false}
        icon="warning"
        title="Xác nhận hoàn tất?"
        body="Trạng thái sẽ chuyển sang SUCCESS."
        confirmButton={<Button>Xác nhận</Button>}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });
});
